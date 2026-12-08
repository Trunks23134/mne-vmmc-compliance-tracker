import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { randomInt } from 'crypto';
import { EmployeeContext } from '../auth/types/role';
import { EmailChannel } from '../notifications/channels/email.channel';
import { SupabaseService } from '../supabase/supabase.service';
import { UpdatePrivacySettingsDto } from './dto/update-privacy-settings.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { RequestEmailChangeDto } from './dto/request-email-change.dto';

const EMAIL_CHANGE_TTL_MS = 10 * 60 * 1000;

@Injectable()
export class ProfileService {
  private readonly pendingEmailChanges = new Map<string, { codeHash: string; newEmail: string; expiresAt: number }>();

  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly emailChannel: EmailChannel,
  ) {}

  async requestEmailChange(currentUser: EmployeeContext, dto: RequestEmailChangeDto) {
    if (currentUser.role !== 'ADMIN' && currentUser.role !== 'UNIT_HEAD') {
      throw new ForbiddenException('Email changes require code confirmation for administrators and unit heads.');
    }

    const code = randomInt(0, 1_000_000).toString().padStart(6, '0');
    const codeHash = await bcrypt.hash(code, 10);
    this.pendingEmailChanges.set(currentUser.id, {
      codeHash,
      newEmail: dto.newEmail.toLowerCase(),
      expiresAt: Date.now() + EMAIL_CHANGE_TTL_MS,
    });

    await this.emailChannel.send(
      dto.newEmail,
      'VMMC TB DOTS — Confirm your new email',
      `Your email-change confirmation code is ${code}. It expires in 10 minutes.`,
    );
    return { message: 'Confirmation code sent to the new email address.' };
  }

  async confirmEmailChange(currentUser: EmployeeContext, code: string) {
    if (currentUser.role !== 'ADMIN' && currentUser.role !== 'UNIT_HEAD') {
      throw new ForbiddenException('Email changes require code confirmation for administrators and unit heads.');
    }

    const pending = this.pendingEmailChanges.get(currentUser.id);
    if (!pending || pending.expiresAt < Date.now()) {
      this.pendingEmailChanges.delete(currentUser.id);
      throw new BadRequestException('Invalid or expired confirmation code.');
    }
    if (!await bcrypt.compare(code, pending.codeHash)) {
      throw new BadRequestException('Invalid or expired confirmation code.');
    }

    const client = this.supabaseService.getClient();
    const { error } = await client
      .from('employees')
      .update({ email: pending.newEmail, updated_at: new Date().toISOString() })
      .eq('id', currentUser.id);
    if (error) throw new BadRequestException(error.message);

    const { error: authError } = await client.auth.admin.updateUserById(currentUser.id, {
      email: pending.newEmail,
      email_confirm: true,
    });
    if (authError) throw new BadRequestException(authError.message);

    this.pendingEmailChanges.delete(currentUser.id);
    return { email: pending.newEmail, message: 'Email address confirmed and updated.' };
  }

  async updateProfile(currentUser: EmployeeContext, dto: UpdateProfileDto) {
    if (dto.email !== undefined && (currentUser.role === 'ADMIN' || currentUser.role === 'UNIT_HEAD')) {
      throw new ForbiddenException('Use the email confirmation flow before changing this account email.');
    }
    const patch = {
      ...(dto.fullName !== undefined && { full_name: dto.fullName }),
      ...(dto.email !== undefined && { email: dto.email }),
      ...(dto.phone !== undefined && { phone: dto.phone }),
    };
    if (Object.keys(patch).length === 0) return { message: 'Nothing to update.' };

    const { data, error } = await this.supabaseService
      .getClient()
      .from('employees')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', currentUser.id)
      .select('id, employee_id, full_name, job_title, email, phone, role, department_id')
      .single();
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  /** Depends on the `employees.privacy_settings` column added in the Phase 10 migration. */
  async getPrivacySettings(currentUser: EmployeeContext) {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('employees')
      .select('privacy_settings')
      .eq('id', currentUser.id)
      .single();
    if (error) throw new BadRequestException(error.message);
    return data.privacy_settings ?? {};
  }

  async updatePrivacySettings(currentUser: EmployeeContext, dto: UpdatePrivacySettingsDto) {
    const current = await this.getPrivacySettings(currentUser);
    const merged = { ...current, ...dto };

    const { data, error } = await this.supabaseService
      .getClient()
      .from('employees')
      .update({ privacy_settings: merged })
      .eq('id', currentUser.id)
      .select('privacy_settings')
      .single();
    if (error) throw new BadRequestException(error.message);
    return data.privacy_settings;
  }

  /** Admin "Performance Overview" card — all-time counts of this admin's own review activity.
   * `approvalRate` replaces the old mock's "Uptime" stat: a system-availability metric never
   * had anything to do with one admin's personal performance, and this app has no real uptime
   * tracking to source it from anyway; approval rate is a real, derivable number that actually
   * belongs in a per-admin performance summary. */
  async getPerformanceStats(currentUser: EmployeeContext) {
    const client = this.supabaseService.getClient();

    const { count: reviews, error: reviewsError } = await client
      .from('documents')
      .select('id', { count: 'exact', head: true })
      .eq('reviewed_by', currentUser.id);
    if (reviewsError) throw new BadRequestException(reviewsError.message);

    const { count: approvals, error: approvalsError } = await client
      .from('documents')
      .select('id', { count: 'exact', head: true })
      .eq('reviewed_by', currentUser.id)
      .eq('review_status', 'APPROVED');
    if (approvalsError) throw new BadRequestException(approvalsError.message);

    const reviewCount = reviews ?? 0;
    const approvalCount = approvals ?? 0;
    return {
      reviews: reviewCount,
      approvals: approvalCount,
      approvalRate: reviewCount > 0 ? Math.round((approvalCount / reviewCount) * 100) : 0,
    };
  }
}

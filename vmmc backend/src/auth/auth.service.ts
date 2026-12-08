import { randomBytes, randomInt } from 'crypto';
import {
  BadRequestException,
  ForbiddenException,
  InternalServerErrorException,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { AuditService } from '../audit/audit.service';
import { describeUserAgent } from '../common/describe-user-agent';
import { EmailChannel } from '../notifications/channels/email.channel';
import { SupabaseService } from '../supabase/supabase.service';
import { readAuthSessionClaims } from './session-claims';
import { Role } from './types/role';

const OTP_TTL_MINUTES = 10;
const LOGIN_OTP_MAX_ATTEMPTS = 5;
const RESET_TOKEN_TTL = '5m';
const RESET_TOKEN_PURPOSE = 'password_reset';

interface PendingLoginChallenge {
  employee: EmployeeRow;
  accessToken: string;
  sessionId: string;
  tokenExpiresAt: number;
  otpHash: string;
  expiresAt: number;
  attempts: number;
  verifying: boolean;
}

interface EmployeeRow {
  id: string;
  auth_user_id: string;
  employee_id: string;
  full_name: string;
  job_title: string | null;
  email: string;
  phone: string | null;
  role: Role;
  department_id: string;
}

const PORTAL_ROLES: Record<'staff' | 'admin', Role[]> = {
  staff: ['STAFF', 'UNIT_HEAD'],
  admin: ['ADMIN', 'HR'],
};

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly forgotPasswordCooldowns = new Map<string, number>();
  private readonly pendingLoginChallenges = new Map<string, PendingLoginChallenge>();
  private readonly FORGOT_PASSWORD_COOLDOWN_MS = 5 * 60 * 1000;

  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
    private readonly auditService: AuditService,
    private readonly emailChannel: EmailChannel,
  ) {}

  async login(
    employeeId: string,
    password: string,
    portal: 'staff' | 'admin',
    context: { ipAddress: string | null; userAgent: string | null },
  ) {
    const employee = await this.findEmployeeByEmployeeId(employeeId);
    if (!employee) throw new UnauthorizedException('Invalid Employee ID or password.');

    const { data, error } = await this.supabaseService.getAnonClient().auth.signInWithPassword({
      email: employee.email,
      password,
    });
    if (error || !data.session) throw new UnauthorizedException('Invalid Employee ID or password.');

    if (!PORTAL_ROLES[portal].includes(employee.role)) {
      throw new ForbiddenException('This account is not authorized for the selected portal.');
    }

    const sharedSeedPassword = this.configService.get<string>('SEED_DEMO_PASSWORD');
    if (password === 'password123' || (sharedSeedPassword && password === sharedSeedPassword)) {
      throw new ForbiddenException('This shared password is no longer allowed. Use Forgot Password to set a new password.');
    }

    const sessionClaims = readAuthSessionClaims(data.session.access_token);
    if (!sessionClaims || sessionClaims.expiresAt * 1000 <= Date.now()) {
      throw new InternalServerErrorException('Could not complete sign-in. Please try again.');
    }

    const challengeId = randomBytes(32).toString('hex');
    const otp = randomInt(0, 1_000_000).toString().padStart(6, '0');
    const otpHash = await bcrypt.hash(otp, 10);
    const expiresAt = Date.now() + OTP_TTL_MINUTES * 60_000;

    this.removeExpiredLoginChallenges();
    this.pendingLoginChallenges.set(challengeId, {
      employee,
      accessToken: data.session.access_token,
      sessionId: sessionClaims.sessionId,
      tokenExpiresAt: sessionClaims.expiresAt,
      otpHash,
      expiresAt,
      attempts: 0,
      verifying: false,
    });

    let delivery: Awaited<ReturnType<EmailChannel['send']>>;
    try {
      delivery = await this.emailChannel.send(
        employee.email,
        'VMMC TB DOTS — Sign-in verification code',
        `Your VMMC sign-in verification code is ${otp}. It expires in ${OTP_TTL_MINUTES} minutes. If you did not try to sign in, you can ignore this email.`,
      );
    } catch (error) {
      this.pendingLoginChallenges.delete(challengeId);
      throw error;
    }

    const developmentEmailFallback = delivery.status === 'LOGGED';
    const productionWithoutDelivery = developmentEmailFallback
      && this.configService.get<string>('NODE_ENV') === 'production';
    if (delivery.status === 'FAILED' || productionWithoutDelivery) {
      this.pendingLoginChallenges.delete(challengeId);
      throw new ServiceUnavailableException('Could not send a verification code. Please try again later.');
    }

    return {
      requiresEmailVerification: true,
      challengeId,
      expiresInSeconds: OTP_TTL_MINUTES * 60,
      message: 'A verification code has been sent to the email address on your account.',
    };
  }

  async verifyLoginOtp(
    challengeId: string,
    code: string,
    context: { ipAddress: string | null; userAgent: string | null },
  ) {
    this.removeExpiredLoginChallenges();
    const challenge = this.pendingLoginChallenges.get(challengeId);
    if (!challenge || challenge.expiresAt <= Date.now() || challenge.tokenExpiresAt * 1000 <= Date.now()) {
      this.pendingLoginChallenges.delete(challengeId);
      throw new UnauthorizedException('Invalid or expired verification code.');
    }
    if (challenge.verifying) throw new UnauthorizedException('Invalid or expired verification code.');

    challenge.verifying = true;
    try {
      const matches = await bcrypt.compare(code, challenge.otpHash);
      if (!matches) {
        challenge.attempts += 1;
        if (challenge.attempts >= LOGIN_OTP_MAX_ATTEMPTS) {
          this.pendingLoginChallenges.delete(challengeId);
        }
        throw new UnauthorizedException('Invalid or expired verification code.');
      }

      await this.registerMfaVerifiedSession(
        challenge.employee.id,
        challenge.sessionId,
        challenge.tokenExpiresAt,
      );
      this.pendingLoginChallenges.delete(challengeId);

      await this.auditService.log({
        actorId: challenge.employee.id,
        action: 'LOGIN',
        entityType: 'auth',
        entityId: challenge.employee.id,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
      });
      await this.recordDeviceLogin(challenge.employee.id, context.userAgent);

      return {
        accessToken: challenge.accessToken,
        expiresAt: challenge.tokenExpiresAt,
        mfaVerified: true,
        user: this.toPublicUser(challenge.employee),
      };
    } finally {
      if (this.pendingLoginChallenges.get(challengeId) === challenge) {
        challenge.verifying = false;
      }
    }
  }

  async forgotPassword(contact: string) {
    const employee = await this.findEmployeeByContact(contact);

    // Always return the same generic response — don't reveal whether the contact matched an account.
    if (!employee) return { message: 'If that account exists, a code has been sent.' };

    const cooldownUntil = this.forgotPasswordCooldowns.get(employee.id) ?? 0;
    if (cooldownUntil > Date.now()) {
      return { message: 'If that account exists, a code has been sent.' };
    }

    const now = new Date().toISOString();
    await this.supabaseService
      .getClient()
      .from('password_reset_otps')
      .delete()
      .eq('employee_id', employee.id)
      .or(`consumed_at.not.is.null,expires_at.lt.${now}`);

    const otp = randomInt(0, 1_000_000).toString().padStart(6, '0');
    const otpHash = await bcrypt.hash(otp, 10);
    const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60_000).toISOString();

    const { error } = await this.supabaseService
      .getClient()
      .from('password_reset_otps')
      .insert({ employee_id: employee.id, otp_hash: otpHash, expires_at: expiresAt });
    if (error) throw new BadRequestException(error.message);

    // EmailChannel itself falls back to logging (`[DEV EMAIL] ...`) when SMTP_USER/SMTP_PASSWORD
    // aren't configured, so this is safe to call unconditionally in every environment.
    await this.emailChannel.send(
      employee.email,
      'VMMC TB DOTS — Password reset code',
      `Your password reset code is ${otp}. It expires in ${OTP_TTL_MINUTES} minutes. If you didn't request this, you can ignore this email.`,
    );
    this.forgotPasswordCooldowns.set(employee.id, Date.now() + this.FORGOT_PASSWORD_COOLDOWN_MS);

    return { message: 'If that account exists, a code has been sent.' };
  }

  async verifyOtp(contact: string, otp: string) {
    const employee = await this.findEmployeeByContact(contact);
    if (!employee) throw new BadRequestException('Invalid or expired code.');

    const { data, error } = await this.supabaseService
      .getClient()
      .from('password_reset_otps')
      .select('id, otp_hash, expires_at, consumed_at')
      .eq('employee_id', employee.id)
      .is('consumed_at', null)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error || !data) throw new BadRequestException('Invalid or expired code.');

    if (new Date(data.expires_at).getTime() < Date.now()) {
      await this.supabaseService
        .getClient()
        .from('password_reset_otps')
        .delete()
        .eq('id', data.id);
      throw new BadRequestException('Invalid or expired code.');
    }
    const matches = await bcrypt.compare(otp, data.otp_hash);
    if (!matches) throw new BadRequestException('Invalid or expired code.');

    await this.supabaseService
      .getClient()
      .from('password_reset_otps')
      .update({ consumed_at: new Date().toISOString() })
      .eq('id', data.id);

    await this.supabaseService
      .getClient()
      .from('password_reset_otps')
      .delete()
      .eq('employee_id', employee.id)
      .or(`consumed_at.not.is.null,expires_at.lt.${new Date().toISOString()}`);

    const resetToken = await this.jwtService.signAsync(
      { sub: employee.id, purpose: RESET_TOKEN_PURPOSE },
      { secret: this.configService.getOrThrow<string>('RESET_TOKEN_SECRET'), expiresIn: RESET_TOKEN_TTL },
    );
    return { resetToken };
  }

  async resetPassword(resetToken: string, newPassword: string) {
    let payload: { sub: string; purpose: string };
    try {
      payload = await this.jwtService.verifyAsync(resetToken, {
        secret: this.configService.getOrThrow<string>('RESET_TOKEN_SECRET'),
      });
    } catch {
      throw new BadRequestException('Invalid or expired reset session.');
    }
    if (payload.purpose !== RESET_TOKEN_PURPOSE) {
      throw new BadRequestException('Invalid or expired reset session.');
    }

    const { data: employee, error: findError } = await this.supabaseService
      .getClient()
      .from('employees')
      .select('id, auth_user_id')
      .eq('id', payload.sub)
      .single();
    if (findError || !employee) throw new BadRequestException('Invalid or expired reset session.');

    const { error } = await this.supabaseService.getClient().auth.admin.updateUserById(employee.auth_user_id, {
      password: newPassword,
    });
    if (error) throw new BadRequestException(error.message);

    return { message: 'Password updated.' };
  }

  async logout(accessToken: string) {
    try {
      await this.supabaseService.getClient().auth.admin.signOut(accessToken, 'global');
    } catch {
      // Token may already be expired/invalid — logout is best-effort either way.
    }
    return { message: 'Logged out.' };
  }

  private removeExpiredLoginChallenges() {
    const now = Date.now();
    for (const [challengeId, challenge] of this.pendingLoginChallenges) {
      if (challenge.expiresAt <= now || challenge.tokenExpiresAt * 1000 <= now) {
        this.pendingLoginChallenges.delete(challengeId);
      }
    }
  }

  private async registerMfaVerifiedSession(employeeId: string, sessionId: string, expiresAt: number) {
    const client = this.supabaseService.getClient();
    const now = new Date().toISOString();
    const { error: cleanupError } = await client
      .from('mfa_verified_sessions')
      .delete()
      .lt('expires_at', now);
    if (cleanupError) {
      this.logger.error(`Could not clean expired MFA sessions: ${cleanupError.message}`);
      throw new ServiceUnavailableException('Could not complete sign-in. Please try again.');
    }

    const { error } = await client.from('mfa_verified_sessions').upsert(
      {
        session_id: sessionId,
        employee_id: employeeId,
        expires_at: new Date(expiresAt * 1000).toISOString(),
      },
      { onConflict: 'session_id' },
    );
    if (error) {
      this.logger.error(`Could not register MFA-verified session: ${error.message}`);
      throw new ServiceUnavailableException('Could not complete sign-in. Please try again.');
    }
  }

  /** Upserts a device row for Profile > Manage Devices, keyed on the browser+OS
   * signature (there's no real device fingerprinting, only a friendly name derived
   * from the user-agent) — matches the previous login's row by name if there is one,
   * otherwise creates a new row. Deliberately lives here rather than importing a
   * Devices module, since that module already needs AuthModule for its own guards
   * and this avoids a circular module dependency for ~10 lines of logic. */
  private async recordDeviceLogin(employeeId: string, userAgent: string | null) {
    const client = this.supabaseService.getClient();
    const name = describeUserAgent(userAgent);
    const now = new Date().toISOString();

    await client.from('devices').update({ is_current: false }).eq('employee_id', employeeId);

    const { data: existing } = await client
      .from('devices')
      .select('id')
      .eq('employee_id', employeeId)
      .eq('name', name)
      .maybeSingle();

    if (existing) {
      await client.from('devices').update({ last_active: now, is_current: true }).eq('id', existing.id);
    } else {
      await client
        .from('devices')
        .insert({ employee_id: employeeId, name, device_type: null, last_active: now, is_current: true, trusted: true });
    }
  }

  private async findEmployeeByEmployeeId(employeeId: string): Promise<EmployeeRow | null> {
    const { data } = await this.supabaseService
      .getClient()
      .from('employees')
      .select('id, auth_user_id, employee_id, full_name, job_title, email, phone, role, department_id')
      .eq('employee_id', employeeId)
      .maybeSingle();
    return data as EmployeeRow | null;
  }

  private async findEmployeeByContact(contact: string): Promise<EmployeeRow | null> {
    const trimmed = contact.trim();
    const columns = 'id, auth_user_id, employee_id, full_name, job_title, email, phone, role, department_id';

    if (trimmed.includes('@')) {
      const { data } = await this.supabaseService
        .getClient()
        .from('employees')
        .select(columns)
        .eq('email', trimmed)
        .maybeSingle();
      return data as EmployeeRow | null;
    }

    // PH mobile numbers may be typed locally (09XXXXXXXXX) or stored internationally
    // (+639XXXXXXXX) — match on the last 10 significant digits either way.
    const last10 = trimmed.replace(/\D/g, '').slice(-10);
    const { data } = await this.supabaseService
      .getClient()
      .from('employees')
      .select(columns)
      .like('phone', `%${last10}`)
      .maybeSingle();
    return data as EmployeeRow | null;
  }

  private toPublicUser(employee: EmployeeRow) {
    return {
      id: employee.id,
      employeeId: employee.employee_id,
      fullName: employee.full_name,
      jobTitle: employee.job_title,
      email: employee.email,
      role: employee.role,
      departmentId: employee.department_id,
    };
  }
}

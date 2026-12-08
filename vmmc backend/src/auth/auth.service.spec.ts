import {
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { createSupabaseClientMock } from '../test-utils/supabase-chain-mock';
import { AuthService } from './auth.service';

const SESSION_ID = '123e4567-e89b-12d3-a456-426614174000';
const EMPLOYEE = {
  id: 'employee-1',
  auth_user_id: 'auth-user-1',
  employee_id: 'VMMC-25-0001',
  full_name: 'Test Employee',
  job_title: 'Staff Nurse',
  email: 'employee@example.test',
  phone: null,
  role: 'STAFF' as const,
  department_id: 'department-1',
};

function createService(
  deliveryStatus: 'SENT' | 'FAILED' | 'LOGGED' = 'SENT',
  nodeEnv?: string,
) {
  const expiresAt = Math.floor(Date.now() / 1000) + 3600;
  const accessToken = [
    'header',
    Buffer.from(
      JSON.stringify({ session_id: SESSION_ID, exp: expiresAt }),
    ).toString('base64url'),
    'signature',
  ].join('.');
  const { client, calls } = createSupabaseClientMock([
    { data: EMPLOYEE, error: null },
    { data: null, error: null },
    { data: null, error: null },
    { data: null, error: null },
    { data: null, error: null },
    { data: null, error: null },
  ]);
  const signInWithPassword = jest.fn().mockResolvedValue({
    data: { session: { access_token: accessToken, expires_at: expiresAt } },
    error: null,
  });
  const supabaseService = {
    getClient: () => client,
    getAnonClient: () => ({ auth: { signInWithPassword } }),
  } as unknown as SupabaseService;
  let deliveredMessage = '';
  const emailChannel = {
    send: jest.fn(async (_to: string, _subject: string, message: string) => {
      deliveredMessage = message;
      return { status: deliveryStatus, providerRef: null, retryCount: 0 };
    }),
  };
  const auditService = { log: jest.fn().mockResolvedValue(undefined) };
  const service = new AuthService(
    supabaseService,
    {
      get: jest.fn((key: string) => (key === 'NODE_ENV' ? nodeEnv : undefined)),
    } as never,
    {} as never,
    auditService as never,
    emailChannel as never,
  );
  return {
    service,
    calls,
    auditService,
    emailChannel,
    getDeliveredCode: () => deliveredMessage.match(/\b\d{6}\b/)?.[0],
  };
}

describe('AuthService mandatory email verification', () => {
  it('withholds the access token until the emailed code is verified, then consumes the challenge', async () => {
    const { service, calls, auditService, emailChannel, getDeliveredCode } =
      createService();
    const context = { ipAddress: '127.0.0.1', userAgent: 'test browser' };

    const challenge = await service.login(
      EMPLOYEE.employee_id,
      'secure-password',
      'staff',
      context,
    );

    expect(challenge).toEqual(
      expect.objectContaining({
        requiresEmailVerification: true,
        expiresInSeconds: 600,
      }),
    );
    expect(challenge).not.toHaveProperty('accessToken');
    expect(emailChannel.send).toHaveBeenCalledTimes(1);
    expect(auditService.log).not.toHaveBeenCalled();

    const code = getDeliveredCode();
    expect(code).toMatch(/^\d{6}$/);
    await expect(
      service.verifyLoginOtp(challenge.challengeId, '000000', context),
    ).rejects.toBeInstanceOf(UnauthorizedException);

    const verification = service.verifyLoginOtp(
      challenge.challengeId,
      code!,
      context,
    );
    await expect(
      service.verifyLoginOtp(challenge.challengeId, code!, context),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    const session = await verification;
    expect(session).toEqual(
      expect.objectContaining({
        accessToken: expect.any(String),
        mfaVerified: true,
        user: expect.objectContaining({ id: EMPLOYEE.id }),
      }),
    );
    expect(calls.slice(1, 3)).toEqual([
      'mfa_verified_sessions',
      'mfa_verified_sessions',
    ]);
    expect(auditService.log).toHaveBeenCalledTimes(1);
    await expect(
      service.verifyLoginOtp(challenge.challengeId, code!, context),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('invalidates a challenge after five incorrect code attempts', async () => {
    const { service, getDeliveredCode } = createService();
    const context = { ipAddress: null, userAgent: null };
    const challenge = await service.login(
      EMPLOYEE.employee_id,
      'secure-password',
      'staff',
      context,
    );
    const correctCode = getDeliveredCode();
    const wrongCode = correctCode === '000000' ? '000001' : '000000';

    for (let attempt = 0; attempt < 5; attempt += 1) {
      await expect(
        service.verifyLoginOtp(challenge.challengeId, wrongCode, context),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    }

    await expect(
      service.verifyLoginOtp(challenge.challengeId, correctCode!, context),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('fails closed when email delivery fails or the production-only development fallback is requested', async () => {
    const context = { ipAddress: null, userAgent: null };
    const smtpFailure = createService('FAILED');
    await expect(
      smtpFailure.service.login(
        EMPLOYEE.employee_id,
        'secure-password',
        'staff',
        context,
      ),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(smtpFailure.calls).toEqual(['employees']);

    const productionFallback = createService('LOGGED', 'production');
    await expect(
      productionFallback.service.login(
        EMPLOYEE.employee_id,
        'secure-password',
        'staff',
        context,
      ),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(productionFallback.calls).toEqual(['employees']);
  });
});

import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { createSupabaseClientMock } from '../../test-utils/supabase-chain-mock';
import { SupabaseAuthGuard } from './supabase-auth.guard';
import { RequestWithEmployee } from '../types/request-with-employee';

const SESSION_ID = '123e4567-e89b-12d3-a456-426614174000';
const EMPLOYEE = {
  id: 'employee-1',
  auth_user_id: 'auth-user-1',
  employee_id: 'VMMC-25-0001',
  full_name: 'Test Employee',
  job_title: 'Staff Nurse',
  email: 'employee@example.test',
  role: 'STAFF',
  department_id: 'department-1',
  birth_date: '1990-01-01',
};

function createContext() {
  const expiresAt = Math.floor(Date.now() / 1000) + 3600;
  const token = [
    'header',
    Buffer.from(
      JSON.stringify({ session_id: SESSION_ID, exp: expiresAt }),
    ).toString('base64url'),
    'signature',
  ].join('.');
  const request = {
    headers: { authorization: `Bearer ${token}` },
  } as RequestWithEmployee;
  const context = {
    switchToHttp: () => ({ getRequest: () => request }),
  } as ExecutionContext;
  return { request, context };
}

describe('SupabaseAuthGuard MFA session enforcement', () => {
  it('rejects a valid Supabase token without an MFA-verified session record', async () => {
    const { client } = createSupabaseClientMock([{ data: null, error: null }]);
    Object.assign(client, {
      auth: {
        getUser: jest
          .fn()
          .mockResolvedValue({
            data: { user: { id: EMPLOYEE.auth_user_id } },
            error: null,
          }),
      },
    });
    const guard = new SupabaseAuthGuard({
      getClient: () => client,
    } as unknown as SupabaseService);
    const { context } = createContext();

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('allows a verified session and attaches the employee context', async () => {
    const { client } = createSupabaseClientMock([
      { data: { session_id: SESSION_ID }, error: null },
      { data: EMPLOYEE, error: null },
    ]);
    Object.assign(client, {
      auth: {
        getUser: jest
          .fn()
          .mockResolvedValue({
            data: { user: { id: EMPLOYEE.auth_user_id } },
            error: null,
          }),
      },
    });
    const guard = new SupabaseAuthGuard({
      getClient: () => client,
    } as unknown as SupabaseService);
    const { context, request } = createContext();

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request.employee).toEqual(
      expect.objectContaining({
        id: EMPLOYEE.id,
        role: EMPLOYEE.role,
      }),
    );
  });
});

import { SupabaseService } from '../supabase/supabase.service';
import type { EmployeeContext } from '../auth/types/role';
import { ActivityService } from './activity.service';

describe('ActivityService recent activity logs', () => {
  it('returns at most the latest 4 entries', async () => {
    const row = {
      action: 'ACCESS',
      entity_type: 'me-profile',
      ip_address: '127.0.0.1',
      user_agent: 'test',
      timestamp: '2026-12-08T00:00:00.000Z',
    };
    const query = {
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
      range: jest.fn().mockReturnThis(),
      returns: jest.fn().mockResolvedValue({ data: [row], error: null }),
    };
    const client = { from: jest.fn().mockReturnValue(query) };
    const service = new ActivityService({ getClient: () => client } as unknown as SupabaseService);
    const employee: EmployeeContext = {
      id: 'employee-1',
      authUserId: 'auth-user-1',
      employeeId: 'VMMC-001',
      fullName: 'Test User',
      jobTitle: null,
      email: 'test@example.com',
      role: 'STAFF',
      departmentId: 'department-1',
      birthDate: '1990-01-01',
    };

    await expect(service.listRecentActivityLogs(employee)).resolves.toEqual([
      { title: 'Accessed Profile', time: row.timestamp, ip: row.ip_address },
    ]);
    expect(query.range).toHaveBeenCalledWith(0, 3);
    expect(query.order).toHaveBeenCalledWith('timestamp', { ascending: false });
  });
});

import { ConflictException, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { ImmunizationsService } from './immunizations.service';

describe('ImmunizationsService duplicate doses', () => {
  const dto = {
    vaccineType: 'Hepatitis B',
    dose: 2,
    administeredDate: '2026-06-15',
  };

  it('rejects a duplicate vaccine dose for the employee', async () => {
    const query = {
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      ilike: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      maybeSingle: jest.fn()
        .mockResolvedValueOnce({ data: { id: 'employee' } })
        .mockResolvedValueOnce({ data: { id: 'existing-dose' } }),
    };
    const client = {
      from: jest.fn().mockImplementation(() => query),
    };
    const service = new ImmunizationsService({ getClient: () => client } as unknown as SupabaseService);

    await expect(service.create('employee-id', dto)).rejects.toBeInstanceOf(ConflictException);
  });

  it('rejects an unknown employee', async () => {
    const query = {
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      maybeSingle: jest.fn().mockResolvedValue({ data: null }),
    };
    const client = { from: jest.fn().mockImplementation(() => query) };
    const service = new ImmunizationsService({ getClient: () => client } as unknown as SupabaseService);

    await expect(service.create('missing-id', dto)).rejects.toBeInstanceOf(NotFoundException);
  });
});

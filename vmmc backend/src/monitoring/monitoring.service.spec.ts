import { ComplianceRecordService } from '../compliance/compliance-record.service';
import { SupabaseService } from '../supabase/supabase.service';
import { ImmunizationsService } from '../tracking/immunizations.service';
import { PepLogsService } from '../tracking/pep-logs.service';
import { EventClassifierService } from './event-classifier.service';
import { MonitoringService } from './monitoring.service';

describe('MonitoringService', () => {
  it('records a failed manual scan and rethrows it', async () => {
    const compliance = {
      ensureCurrentCycleRecords: jest.fn().mockRejectedValue(new Error('database unavailable')),
    } as unknown as ComplianceRecordService;
    const service = new MonitoringService(
      {} as SupabaseService,
      compliance,
      {} as EventClassifierService,
      {} as PepLogsService,
      {} as ImmunizationsService,
    );

    await expect(service.runScan()).rejects.toThrow('database unavailable');

    expect(service.getStatus()).toEqual(expect.objectContaining({
      status: 'FAILED',
      trigger: 'MANUAL',
      recordsProcessed: 0,
      error: 'database unavailable',
    }));
  });
});

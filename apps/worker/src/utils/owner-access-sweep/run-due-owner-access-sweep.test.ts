import {
  OWNER_ACCESS_LOG,
  OWNER_ACCESS_SWEEP_MAX_INTERVAL_HOURS,
} from '@worker/constants/owner-access';
import {
  MOCK_NOW,
  MOCK_ONE_HOUR_MS,
  freezeClock,
} from '@worker/testing/clock/frozen-clock';
import { logger } from '@worker/utils/logger/logger';
import { ownerAccessSweepEnv as mockEnv } from '@worker/utils/owner-access-sweep-env/__mocks__/owner-access-sweep-env';

import { runDueOwnerAccessSweep } from './run-due-owner-access-sweep';
import { runOwnerAccessSweep } from './run-owner-access-sweep';

vi.mock('@worker/utils/owner-access-sweep-env/owner-access-sweep-env');
vi.mock('./run-owner-access-sweep');

const MOCK_SWEEP_RESULT = { checked: 2, revoked: 0, failed: 0 };
const MOCK_INTERVAL_HOURS = 6;
const MOCK_SKIPPED_HOUR = MOCK_NOW.getUTCHours();
const MOCK_DUE_HOUR = 12;

function setUtcHour(hour: number): void {
  vi.setSystemTime(
    MOCK_NOW.getTime() + (hour - MOCK_SKIPPED_HOUR) * MOCK_ONE_HOUR_MS,
  );
}

describe(runDueOwnerAccessSweep, () => {
  beforeEach(() => {
    freezeClock();
    mockEnv.OWNER_ACCESS_SWEEP_INTERVAL_HOURS = undefined;
    vi.mocked(runOwnerAccessSweep).mockResolvedValue(MOCK_SWEEP_RESULT);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('runs the sweep every hour while no interval is set', async () => {
    await expect(runDueOwnerAccessSweep()).resolves.toEqual(MOCK_SWEEP_RESULT);
  });

  it('runs the sweep at midnight on a daily interval', async () => {
    mockEnv.OWNER_ACCESS_SWEEP_INTERVAL_HOURS =
      OWNER_ACCESS_SWEEP_MAX_INTERVAL_HOURS;
    setUtcHour(0);

    await expect(runDueOwnerAccessSweep()).resolves.toEqual(MOCK_SWEEP_RESULT);
  });

  describe('with an interval set', () => {
    beforeEach(() => {
      mockEnv.OWNER_ACCESS_SWEEP_INTERVAL_HOURS = MOCK_INTERVAL_HOURS;
    });

    it('runs the sweep in an hour the interval divides', async () => {
      setUtcHour(MOCK_DUE_HOUR);

      await expect(runDueOwnerAccessSweep()).resolves.toEqual(
        MOCK_SWEEP_RESULT,
      );
    });

    it('skips the sweep and logs the skip in any other hour', async () => {
      await expect(runDueOwnerAccessSweep()).resolves.toEqual({
        skipped: true,
      });
      expect(runOwnerAccessSweep).not.toHaveBeenCalled();
      expect(logger.info).toHaveBeenCalledWith(OWNER_ACCESS_LOG.SWEEP_SKIPPED, {
        hour: MOCK_SKIPPED_HOUR,
        intervalHours: MOCK_INTERVAL_HOURS,
      });
    });
  });
});

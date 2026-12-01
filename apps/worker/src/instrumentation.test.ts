import { registerLogSink } from '@shinefold/insight';
import { MOCK_LOKI_ENV } from '@worker/testing/loki-env/fixtures';
import { env } from '@worker/utils/env/__mocks__/env';

import { register } from './instrumentation';

vi.mock('@vercel/functions', () => ({ waitUntil: vi.fn() }));
vi.mock('@shinefold/insight', () => ({
  createLokiSink: vi.fn(() => vi.fn()),
  registerLogSink: vi.fn(),
}));
vi.mock('@worker/utils/env/env');

const MOCK_INVALID_INTERVAL_HOURS = '5';

describe(register, () => {
  beforeEach(() => {
    Object.assign(env, MOCK_LOKI_ENV);
  });

  it('ships logs in the Node.js runtime', async () => {
    vi.stubEnv('NEXT_RUNTIME', 'nodejs');

    await register();

    expect(registerLogSink).toHaveBeenCalledOnce();
  });

  it('registers nothing in the edge runtime', async () => {
    vi.stubEnv('NEXT_RUNTIME', 'edge');

    await register();

    expect(registerLogSink).not.toHaveBeenCalled();
  });

  it('fails in the Node.js runtime on an invalid owner-access sweep interval', async () => {
    vi.resetModules();
    vi.stubEnv('NEXT_RUNTIME', 'nodejs');
    vi.stubEnv('SKIP_ENV_VALIDATION', '');
    vi.stubEnv(
      'OWNER_ACCESS_SWEEP_INTERVAL_HOURS',
      MOCK_INVALID_INTERVAL_HOURS,
    );

    await expect(register()).rejects.toThrow();
  });
});

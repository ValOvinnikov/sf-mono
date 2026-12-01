const MOCK_INTERVAL_HOURS = '6';
const MOCK_INVALID_INTERVAL_HOURS = ['0', '5', '25', '6.5', 'six'];

async function loadEnv() {
  vi.resetModules();
  const { ownerAccessSweepEnv } = await import('./owner-access-sweep-env');
  return ownerAccessSweepEnv;
}

describe('ownerAccessSweepEnv', () => {
  beforeEach(() => {
    vi.stubEnv('SKIP_ENV_VALIDATION', '');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('reads the owner-access sweep interval as a whole number of hours', async () => {
    vi.stubEnv('OWNER_ACCESS_SWEEP_INTERVAL_HOURS', MOCK_INTERVAL_HOURS);

    const env = await loadEnv();

    expect(env.OWNER_ACCESS_SWEEP_INTERVAL_HOURS).toBe(
      Number(MOCK_INTERVAL_HOURS),
    );
  });

  it('leaves the owner-access sweep interval unset when it is empty', async () => {
    vi.stubEnv('OWNER_ACCESS_SWEEP_INTERVAL_HOURS', '');

    const env = await loadEnv();

    expect(env.OWNER_ACCESS_SWEEP_INTERVAL_HOURS).toBeUndefined();
  });

  it.each(MOCK_INVALID_INTERVAL_HOURS)(
    'fails validation for an owner-access sweep interval of %s',
    async (value) => {
      vi.stubEnv('OWNER_ACCESS_SWEEP_INTERVAL_HOURS', value);

      await expect(loadEnv()).rejects.toThrow();
    },
  );
});

import { mockReadyTenant } from '@platform/testing/tenants/fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';

import { resolveContentLanguages } from './resolve-content-languages';

vi.mock('@shinefold/db', () => ({
  queries: { tenants: { selectLiveLocalesWithin: vi.fn() } },
}));

const { EN, NL, FR } = LOCALE_ISO_CODES;
const TENANT = mockReadyTenant({ locale: NL, additionalLocales: [FR, EN] });
const MOCK_LIVE = [NL, FR];

describe(resolveContentLanguages, () => {
  beforeEach(() => {
    vi.mocked(queries.tenants.selectLiveLocalesWithin).mockReturnValue(
      MOCK_LIVE,
    );
  });

  it('offers the default language first, then the stored ones in their order', () => {
    const { defaultLanguage, offered } = resolveContentLanguages(TENANT);

    expect(defaultLanguage).toBe(NL);
    expect(offered).toEqual([NL, FR, EN]);
  });

  it('takes the live languages from the tenant row and its entitlements', () => {
    const { live } = resolveContentLanguages(TENANT);

    expect(live).toBe(MOCK_LIVE);
    expect(queries.tenants.selectLiveLocalesWithin).toHaveBeenCalledWith(
      TENANT,
      TENANT.entitlements,
    );
  });
});

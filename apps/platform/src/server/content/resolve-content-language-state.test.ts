import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import { mockReadyTenant } from '@platform/testing/tenants/fixtures';
import {
  LOCALE_BCP47_TAGS,
  LOCALE_ISO_CODES,
} from '@shinefold/config/constants';
import { queries } from '@shinefold/db';

import {
  resolveContentLanguageState,
  resolveContentLanguageTag,
} from './resolve-content-language-state';

vi.mock('@shinefold/db', () => ({
  queries: { tenants: { selectLiveLocalesWithin: vi.fn() } },
}));

const { EN, NL, FR } = LOCALE_ISO_CODES;
const MOCK_TENANT = mockReadyTenant({
  locale: NL,
  additionalLocales: [FR, EN],
});
const MOCK_CONTEXT = mockMembershipContext(MOCK_TENANT);
const MOCK_LIVE = [NL, FR];

describe(resolveContentLanguageState, () => {
  beforeEach(() => {
    vi.mocked(queries.tenants.selectLiveLocalesWithin).mockReturnValue(
      MOCK_LIVE,
    );
  });

  it('offers the default language first, then the stored ones in their order', () => {
    const { defaultLanguage, offered } = resolveContentLanguageState(
      MOCK_CONTEXT,
      undefined,
    );

    expect(defaultLanguage).toBe(NL);
    expect(offered).toEqual([NL, FR, EN]);
  });

  it('takes the live languages from the tenant row and its entitlements', () => {
    const { live } = resolveContentLanguageState(MOCK_CONTEXT, undefined);

    expect(live).toBe(MOCK_LIVE);
    expect(queries.tenants.selectLiveLocalesWithin).toHaveBeenCalledWith(
      MOCK_TENANT,
      MOCK_TENANT.entitlements,
    );
  });

  it('chooses the language the parameter names', () => {
    const { current } = resolveContentLanguageState(
      MOCK_CONTEXT,
      LOCALE_BCP47_TAGS.EN,
    );

    expect(current).toBe(EN);
  });

  it.each([
    ['the page’s own language when no language is named', undefined, FR],
    ['the named language over the page’s own', LOCALE_BCP47_TAGS.NL, NL],
  ])('chooses %s', (_case, param, expected) => {
    const { current } = resolveContentLanguageState(MOCK_CONTEXT, param, FR);

    expect(current).toBe(expected);
  });

  it.each([
    ['no tag for the default language', LOCALE_BCP47_TAGS.NL, undefined],
    ['the chosen language’s tag', LOCALE_BCP47_TAGS.FR, LOCALE_BCP47_TAGS.FR],
  ])('resolves %s', (_case, param, expected) => {
    expect(resolveContentLanguageTag(MOCK_CONTEXT, param)).toBe(expected);
  });
});

import {
  CONTENT_EDITOR_LOG,
  SANITY_BUILT_IN_TYPE,
} from '@platform/constants/content-editor';
import { listPageLanguages } from '@platform/server/content/list-page-languages';
import { mockPageLanguage } from '@platform/testing/content-editor/content-language-fixtures';
import { mockLinkDocument } from '@platform/testing/content-editor/fixtures';
import { mockReferenceCandidate } from '@platform/testing/content-editor/reference-fixtures';
import { mockTenant } from '@platform/testing/tenants/mock-tenant';
import { INTERNAL_REFERENCE_FIELD } from '@platform/utils/link-document-type/link-document-type';
import { logger } from '@platform/utils/logger/logger';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { loadLinkPageLanguages } from './load-link-page-languages';

vi.mock('@platform/server/content/list-page-languages', () => ({
  listPageLanguages: vi.fn(),
}));
vi.mock('@platform/utils/logger/logger');

const linkLanguagesFaker = createMockFaker(85151);

const { EN, NL } = LOCALE_ISO_CODES;
const MOCK_TENANT = mockTenant();
const MOCK_PAGE = mockReferenceCandidate();
const MOCK_LINK = mockLinkDocument({
  [INTERNAL_REFERENCE_FIELD]: {
    _type: SANITY_BUILT_IN_TYPE.REFERENCE,
    _ref: MOCK_PAGE.id,
  },
});
const MOCK_LANGUAGES = [mockPageLanguage(EN)];
const MOCK_ERROR = new Error(linkLanguagesFaker.lorem.sentence());

const load = () =>
  loadLinkPageLanguages(MOCK_TENANT, MOCK_LINK, { [MOCK_PAGE.id]: MOCK_PAGE }, [
    EN,
    NL,
  ]);

describe(loadLinkPageLanguages, () => {
  it('lists the languages of the page the link points to', async () => {
    vi.mocked(listPageLanguages).mockResolvedValueOnce(MOCK_LANGUAGES);

    const loaded = await load();

    expect(loaded).toEqual({ pageId: MOCK_PAGE.id, languages: MOCK_LANGUAGES });
  });

  it('logs a failed read and leaves the note out', async () => {
    vi.mocked(listPageLanguages).mockRejectedValueOnce(MOCK_ERROR);

    const loaded = await load();

    expect(loaded).toBeUndefined();
    expect(logger.error).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.PAGE_LANGUAGES_FAILED,
      expect.objectContaining({ pageId: MOCK_PAGE.id }),
    );
  });
});

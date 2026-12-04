import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { listPageLanguages } from '@platform/server/content/list-page-languages';
import { mockPageLanguage } from '@platform/testing/content-editor/content-language-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/tenant-identity';
import { logger } from '@platform/utils/logger/logger';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { listPageLanguagesAction } from './list-page-languages-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content/list-page-languages', () => ({
  listPageLanguages: vi.fn(),
}));
vi.mock('@platform/utils/logger/logger');

const pageLanguagesFaker = createMockFaker(8515);

const { EN, NL } = LOCALE_ISO_CODES;
const MOCK_LANGUAGES = [mockPageLanguage(EN), mockPageLanguage(NL, false)];
const MOCK_INPUT = { tenantId: MOCK_TENANT_ID, pageId: mockPageId() };
const MOCK_ERROR = new Error(pageLanguagesFaker.lorem.sentence());

describe(listPageLanguagesAction, () => {
  it('lists the languages the page has a version in', async () => {
    vi.mocked(listPageLanguages).mockResolvedValueOnce(MOCK_LANGUAGES);

    const result = await listPageLanguagesAction(MOCK_INPUT);

    expect(result).toEqual({ isLoaded: true, languages: MOCK_LANGUAGES });
  });

  it('reads nothing for malformed input', async () => {
    const result = await listPageLanguagesAction({
      ...MOCK_INPUT,
      pageId: '',
    });

    expect(result).toEqual({ isLoaded: false });
    expect(listPageLanguages).not.toHaveBeenCalled();
  });

  it('logs a failed read and reports it unloaded', async () => {
    vi.mocked(listPageLanguages).mockRejectedValueOnce(MOCK_ERROR);

    const result = await listPageLanguagesAction(MOCK_INPUT);

    expect(result).toEqual({ isLoaded: false });
    expect(logger.error).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.PAGE_LANGUAGES_FAILED,
      expect.objectContaining({ pageId: MOCK_INPUT.pageId }),
    );
  });
});

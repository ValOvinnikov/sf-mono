import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { findContentEditor } from '@platform/server/auth/require-content-editor';
import { loadGuidePage } from '@platform/server/content-editor/load-guide-page';
import {
  MOCK_DRAFT_NOT_FOUND,
  mockContentEditorDocument,
} from '@platform/testing/content-editor/editor-view-fixtures';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { mockContentEditorContext } from '@platform/testing/memberships/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { loadGuidePageAction } from './load-guide-page-action';

vi.mock('@platform/server/auth/require-content-editor', () => ({
  findContentEditor: vi.fn(),
}));

vi.mock('@platform/server/content-editor/load-guide-page', () => ({
  loadGuidePage: vi.fn(),
}));

const MOCK_GUIDE_PAGE = {
  loaded: mockContentEditorDocument(),
  defaultLanguagePage: undefined,
};

const load = () =>
  loadGuidePageAction(MOCK_TENANT_ID, MOCK_CONTENT_DOCUMENT_ID);

describe(loadGuidePageAction, () => {
  beforeEach(() => {
    vi.mocked(findContentEditor).mockResolvedValue(mockContentEditorContext());
    vi.mocked(loadGuidePage).mockResolvedValue(MOCK_GUIDE_PAGE);
  });

  it("loads the page against the site's default language", async () => {
    await expect(load()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      ...MOCK_GUIDE_PAGE,
    });
    expect(loadGuidePage).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      LOCALE_ISO_CODES.EN,
      MOCK_CONTENT_DOCUMENT_ID,
    );
  });

  it.each([
    [
      'someone no longer allowed to edit',
      () => vi.mocked(findContentEditor).mockResolvedValue(undefined),
    ],
    [
      'a page that is not there',
      () => vi.mocked(loadGuidePage).mockResolvedValue(undefined),
    ],
  ])('refuses %s', async (_, arrange) => {
    arrange();

    await expect(load()).resolves.toEqual(MOCK_DRAFT_NOT_FOUND);
  });

  it('fails, and logs it, when the page cannot be read', async () => {
    vi.mocked(loadGuidePage).mockRejectedValue(new Error());

    await expect(load()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.LOAD_DRAFT_FAILED,
      expect.objectContaining({ documentId: MOCK_CONTENT_DOCUMENT_ID }),
    );
  });
});

import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { act, renderHookWithIntl } from '@platform/testing/custom-render';
import { mockLocaleRouterPush } from '@platform/testing/mock-locale-router';
import { contentDocumentHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import { loadDocument } from '@platform/utils/load-document/load-document';
import { adminRoutes } from '@platform/utils/routes/routes';
import { ACTION_OUTCOME } from '@shinefold/config';
import type { Mock } from 'vitest';

import { useNewContentDocument } from './use-new-content-document';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/utils/load-document/load-document');

const MOCK_PAGES_PATH = adminRoutes.dashboardContent(CONTENT_SECTION.PAGES);
const MOCK_POSTS_PATH = adminRoutes.dashboardContent(CONTENT_SECTION.POSTS);

const MOCK_CREATED = {
  outcome: ACTION_OUTCOME.SUCCESS,
  id: MOCK_CONTENT_DOCUMENT_ID,
} as const;

const openCreated = async (listPath: string) => {
  const { result } = renderHookWithIntl(() => useNewContentDocument(listPath));

  await act(async () => {
    result.current.open(() => Promise.resolve(MOCK_CREATED), 'createFailed');
  });
};

describe(useNewContentDocument, () => {
  let push: Mock;

  beforeEach(() => {
    push = mockLocaleRouterPush();
  });

  it('loads a new page as a whole document', async () => {
    await openCreated(MOCK_PAGES_PATH);

    expect(loadDocument).toHaveBeenCalledWith(
      contentDocumentHref(MOCK_PAGES_PATH, MOCK_CONTENT_DOCUMENT_ID),
    );
    expect(push).not.toHaveBeenCalled();
  });

  it('moves to a new post in place', async () => {
    await openCreated(MOCK_POSTS_PATH);

    expect(push).toHaveBeenCalledWith(
      contentDocumentHref(MOCK_POSTS_PATH, MOCK_CONTENT_DOCUMENT_ID),
    );
    expect(loadDocument).not.toHaveBeenCalled();
  });
});

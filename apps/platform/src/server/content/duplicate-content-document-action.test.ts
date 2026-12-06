import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_DOCUMENT_LOG } from '@platform/constants/content-list';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { MOCK_AUTHOR_PERSON_ID } from '@platform/testing/content-editor/author-fixtures';
import { mockHomePageDocument } from '@platform/testing/content-editor/document-in-use-fixtures';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  mockLinkDocument,
  mockPersonDocument,
  mockPostDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CONTENT_AT_CEILING_RESULT,
  MOCK_CONTENT_NOT_FOUND_RESULT,
  MOCK_CONTENT_OWNER_ONLY_RESULT,
  MOCK_CONTENT_PERMANENT_RESULT,
  MOCK_COPY_DOCUMENT_ID,
} from '@platform/testing/content-editor/list-fixtures';
import { mockReference } from '@platform/testing/content-editor/page-editor-fixtures';
import {
  mockAutomaticRedirectDocument,
  mockRedirectDocument,
} from '@platform/testing/content-editor/redirect-fixtures';
import {
  mockEditorMembershipContext,
  mockMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { findAuthorField } from '@platform/utils/author-field/author-field';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME, NEXT_NAVIGATION_ERROR } from '@shinefold/config';
import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { okResult } from '@shinefold/utils';

import { duplicateContentDocumentAction } from './duplicate-content-document-action';
import { isAtContentCeiling } from './is-at-content-ceiling';
import { isStoredAutomaticRedirect } from './stored-automatic-redirect';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/logger/logger');
vi.mock('./discard-orphan-page-template');
vi.mock('./is-at-content-ceiling');
vi.mock('./stored-automatic-redirect');
vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      getContentDocument: vi.fn(),
      saveContentDocumentDraft: vi.fn(),
    },
  },
}));

const CONTEXT = mockEditorMembershipContext(mockReadyTenant());
const { getContentDocument, saveContentDocumentDraft: saveDraft } = vi.mocked(
  queries.contentDocuments,
);

const arrangeSource = (document: TContentDocument) => {
  getContentDocument.mockResolvedValueOnce(
    mockStoredContentDocument({ document }),
  );
};

const duplicate = (section: string = CONTENT_SECTION.LINKS) =>
  duplicateContentDocumentAction(
    MOCK_TENANT_ID,
    section,
    MOCK_CONTENT_DOCUMENT_ID,
  );

describe(duplicateContentDocumentAction, () => {
  beforeEach(() => {
    vi.spyOn(crypto, 'randomUUID').mockReturnValue(
      MOCK_COPY_DOCUMENT_ID as ReturnType<typeof crypto.randomUUID>,
    );
    vi.mocked(requireContentEditor).mockResolvedValue(CONTEXT);
    saveDraft.mockResolvedValue(okResult({ revision: 1 }));
  });

  it('saves a draft copy of the current content under a new id', async () => {
    const source = mockLinkDocument();
    arrangeSource(source);

    const result = await duplicate();

    expect(getContentDocument).toHaveBeenCalledExactlyOnceWith(
      CONTEXT.tenant.id,
      MOCK_CONTENT_DOCUMENT_ID,
      CONTENT_COPY.DRAFT,
    );
    expect(saveDraft).toHaveBeenCalledExactlyOnceWith(
      CONTEXT.tenant.id,
      { ...source, _id: MOCK_COPY_DOCUMENT_ID },
      undefined,
      CONTEXT.membership.userId,
    );
    expect(result).toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      id: MOCK_COPY_DOCUMENT_ID,
    });
  });

  it('keeps the author of a duplicated post', async () => {
    const authorField = findAuthorField(POST_PAGE_TYPE)?.name ?? '';
    const author = mockReference(MOCK_AUTHOR_PERSON_ID);
    arrangeSource({ ...mockPostDocument(), [authorField]: author });

    await duplicate(CONTENT_SECTION.POSTS);
    const [[, copy] = []] = saveDraft.mock.calls;

    expect(copy?.[authorField]).toEqual(author);
  });

  it('404s whoever the content gate turns away, before reading', async () => {
    vi.mocked(requireContentEditor).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
    );

    await expect(duplicate()).rejects.toThrow(
      NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND,
    );
    expect(getContentDocument).not.toHaveBeenCalled();
  });

  it('refuses a document that is gone', async () => {
    getContentDocument.mockResolvedValueOnce(undefined);

    await expect(duplicate()).resolves.toEqual(MOCK_CONTENT_NOT_FOUND_RESULT);
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it.each([
    {
      case: 'a page that always exists',
      document: mockHomePageDocument(),
      section: CONTENT_SECTION.PAGES,
      expected: MOCK_CONTENT_PERMANENT_RESULT,
    },
    {
      case: 'a document of another section',
      document: mockPersonDocument(),
      section: undefined,
      expected: MOCK_CONTENT_NOT_FOUND_RESULT,
    },
  ])('refuses $case', async ({ document, section, expected }) => {
    arrangeSource(document);

    await expect(duplicate(section)).resolves.toEqual(expected);
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('refuses an editor a copy of a redirect', async () => {
    arrangeSource(mockRedirectDocument());

    await expect(duplicate(CONTENT_SECTION.REDIRECTS)).resolves.toEqual(
      MOCK_CONTENT_OWNER_ONLY_RESULT,
    );
    expect(isStoredAutomaticRedirect).not.toHaveBeenCalled();
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('refuses a copy of a post at the content ceiling', async () => {
    arrangeSource(mockPostDocument());
    vi.mocked(isAtContentCeiling).mockResolvedValueOnce(true);

    await expect(duplicate(CONTENT_SECTION.POSTS)).resolves.toEqual(
      MOCK_CONTENT_AT_CEILING_RESULT,
    );
    expect(isAtContentCeiling).toHaveBeenCalledExactlyOnceWith(
      CONTEXT.tenant.id,
      POST_PAGE_TYPE,
    );
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('refuses a redirect the site made', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockMembershipContext(CONTEXT.tenant),
    );
    arrangeSource(mockAutomaticRedirectDocument());
    vi.mocked(isStoredAutomaticRedirect).mockResolvedValueOnce(true);

    await expect(duplicate(CONTENT_SECTION.REDIRECTS)).resolves.toEqual(
      MOCK_CONTENT_NOT_FOUND_RESULT,
    );
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('logs and reports a save that throws', async () => {
    arrangeSource(mockLinkDocument());
    saveDraft.mockRejectedValueOnce(new Error());

    await expect(duplicate()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    const [[event, context] = []] = vi.mocked(logger.error).mock.calls;

    expect(event).toBe(CONTENT_DOCUMENT_LOG.DUPLICATE_FAILED);
    expect(context?.documentId).toBe(MOCK_COPY_DOCUMENT_ID);
  });
});

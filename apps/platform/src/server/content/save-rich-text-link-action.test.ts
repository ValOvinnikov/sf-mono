import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_MODEL_CONTEXT,
  MOCK_CONTENT_REVISION,
  MOCK_LINK_URL,
  MOCK_NEXT_CONTENT_REVISION,
  MOCK_POST_TITLE,
  mockLinkDocument,
  mockLocalizedString,
  mockPostDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { MOCK_NEW_DOCUMENT_ID } from '@platform/testing/content-editor/list-fixtures';
import { mockEditorMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import { CONTENT_RULE, LINK_TYPE } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { errorResult, okResult } from '@shinefold/utils';

import { saveRichTextLinkAction } from './save-rich-text-link-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/build-content-model-context', () => ({
  buildContentModelContext: vi.fn(async () => MOCK_CONTENT_MODEL_CONTEXT),
}));
vi.mock('@platform/utils/logger/logger');
vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      getContentDocument: vi.fn(),
      listContentDocuments: vi.fn(),
      saveContentDocumentDraft: vi.fn(),
      publishContentDocument: vi.fn(),
    },
  },
}));

const MOCK_MALFORMED_ADDRESS = 'not a web address';
const CONTEXT = mockEditorMembershipContext(mockReadyTenant());
const PAGE_DESTINATION = {
  linkType: LINK_TYPE.INTERNAL,
  pageId: MOCK_CONTENT_DOCUMENT_ID,
};
const ADDRESS_DESTINATION = {
  linkType: LINK_TYPE.EXTERNAL,
  url: MOCK_LINK_URL,
  openInNewTab: true,
};

const {
  getContentDocument,
  listContentDocuments,
  saveContentDocumentDraft,
  publishContentDocument,
} = vi.mocked(queries.contentDocuments);

const save = (
  destination: Parameters<typeof saveRichTextLinkAction>[0]['destination'],
) => saveRichTextLinkAction({ tenantId: MOCK_TENANT_ID, destination });

const publishedLinks = (...documents: ReturnType<typeof mockLinkDocument>[]) =>
  listContentDocuments.mockResolvedValue(
    documents.map((document) => mockStoredContentDocument({ document })),
  );

describe(saveRichTextLinkAction, () => {
  beforeEach(() => {
    vi.spyOn(crypto, 'randomUUID').mockReturnValue(
      MOCK_NEW_DOCUMENT_ID as ReturnType<typeof crypto.randomUUID>,
    );
    vi.mocked(requireContentEditor).mockResolvedValue(CONTEXT);
    getContentDocument.mockResolvedValue(
      mockStoredContentDocument({ document: mockPostDocument() }),
    );
    publishedLinks();
    saveContentDocumentDraft.mockResolvedValue(
      okResult({ revision: MOCK_CONTENT_REVISION }),
    );
    publishContentDocument.mockResolvedValue(
      okResult({
        id: MOCK_NEW_DOCUMENT_ID,
        revision: MOCK_NEXT_CONTENT_REVISION,
        before: undefined,
        after: mockLinkDocument(),
      }),
    );
  });

  it('reuses a published link to the same page and writes nothing', async () => {
    const existing = mockLinkDocument({
      _id: MOCK_NEW_DOCUMENT_ID,
      internalReference: { _type: 'reference', _ref: MOCK_CONTENT_DOCUMENT_ID },
    });
    publishedLinks(existing);

    await expect(save(PAGE_DESTINATION)).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      linkId: MOCK_NEW_DOCUMENT_ID,
    });
    expect(saveContentDocumentDraft).not.toHaveBeenCalled();
  });

  it('creates and publishes a link named after the page when none exists', async () => {
    const result = await save(PAGE_DESTINATION);

    expect(saveContentDocumentDraft).toHaveBeenCalledExactlyOnceWith(
      CONTEXT.tenant.id,
      expect.objectContaining({
        _id: MOCK_NEW_DOCUMENT_ID,
        title: MOCK_POST_TITLE,
        linkType: LINK_TYPE.INTERNAL,
        internalReference: {
          _type: 'reference',
          _ref: MOCK_CONTENT_DOCUMENT_ID,
        },
      }),
      undefined,
      CONTEXT.membership.userId,
    );
    expect(publishContentDocument).toHaveBeenCalledExactlyOnceWith(
      CONTEXT.tenant.id,
      MOCK_NEW_DOCUMENT_ID,
      MOCK_CONTENT_REVISION,
      CONTEXT.membership.userId,
    );
    expect(result).toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      linkId: MOCK_NEW_DOCUMENT_ID,
    });
  });

  it('reuses a published web link with the same address and new-tab choice', async () => {
    publishedLinks(
      mockLinkDocument({
        _id: MOCK_NEW_DOCUMENT_ID,
        linkType: LINK_TYPE.EXTERNAL,
        url: mockLocalizedString(MOCK_LINK_URL),
        openInNewTab: true,
      }),
    );

    await expect(save(ADDRESS_DESTINATION)).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      linkId: MOCK_NEW_DOCUMENT_ID,
    });
    expect(saveContentDocumentDraft).not.toHaveBeenCalled();
  });

  it('refuses a malformed web address with the link type’s rule and writes nothing', async () => {
    const result = await save({
      ...ADDRESS_DESTINATION,
      url: MOCK_MALFORMED_ADDRESS,
    });

    expect(result).toEqual({
      outcome: ACTION_OUTCOME.INVALID,
      fieldErrors: { url: { reason: CONTENT_RULE.LINK_ADDRESS } },
    });
    expect(saveContentDocumentDraft).not.toHaveBeenCalled();
  });

  it('refuses a page that no longer exists', async () => {
    getContentDocument.mockResolvedValue(undefined);

    await expect(save(PAGE_DESTINATION)).resolves.toEqual({
      outcome: ACTION_OUTCOME.INVALID,
      fieldErrors: {},
    });
    expect(saveContentDocumentDraft).not.toHaveBeenCalled();
  });

  it('reports a server error and logs it when publishing the new link fails', async () => {
    publishContentDocument.mockResolvedValue(errorResult(undefined));

    await expect(save(ADDRESS_DESTINATION)).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      CONTENT_EDITOR_LOG.RICH_TEXT_LINK_SAVE_FAILED,
      expect.objectContaining({ documentId: MOCK_NEW_DOCUMENT_ID }),
    );
  });
});

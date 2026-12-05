import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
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
import { mockContentEditorContext } from '@platform/testing/memberships/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import { CONTENT_RULE, LINK_TYPE } from '@shinefold/config/constants';
import { reference } from '@shinefold/config/starter-content/starter-fields';
import { queries } from '@shinefold/db';
import { errorResult, okResult } from '@shinefold/utils';

import { recordContentPublished } from './record-content-audit-event';
import { saveRichTextLinkAction } from './save-rich-text-link-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/build-content-model-context');
vi.mock('@platform/utils/logger/logger');
vi.mock('./record-content-audit-event');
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
const MOCK_CONTEXT = mockContentEditorContext();
const MOCK_PAGE_DESTINATION = {
  linkType: LINK_TYPE.INTERNAL,
  pageId: MOCK_CONTENT_DOCUMENT_ID,
};
const MOCK_ADDRESS_DESTINATION = {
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
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_CONTEXT);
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

  it.each([
    {
      kind: 'a link to the same page',
      destination: MOCK_PAGE_DESTINATION,
      existing: { internalReference: reference(MOCK_CONTENT_DOCUMENT_ID) },
    },
    {
      kind: 'a web link with the same address and new-tab choice',
      destination: MOCK_ADDRESS_DESTINATION,
      existing: {
        linkType: LINK_TYPE.EXTERNAL,
        url: mockLocalizedString(MOCK_LINK_URL),
        openInNewTab: true,
      },
    },
  ])(
    'reuses a published $kind and writes nothing',
    async ({ destination, existing }) => {
      publishedLinks(
        mockLinkDocument({ _id: MOCK_NEW_DOCUMENT_ID, ...existing }),
      );

      await expect(save(destination)).resolves.toEqual({
        outcome: ACTION_OUTCOME.SUCCESS,
        linkId: MOCK_NEW_DOCUMENT_ID,
      });
      expect(saveContentDocumentDraft).not.toHaveBeenCalled();
    },
  );

  it('creates, publishes and records a link named after the page when none exists', async () => {
    const result = await save(MOCK_PAGE_DESTINATION);

    expect(saveContentDocumentDraft).toHaveBeenCalledExactlyOnceWith(
      MOCK_CONTEXT.tenant.id,
      expect.objectContaining({
        _id: MOCK_NEW_DOCUMENT_ID,
        title: MOCK_POST_TITLE,
        linkType: LINK_TYPE.INTERNAL,
        internalReference: reference(MOCK_CONTENT_DOCUMENT_ID),
      }),
      undefined,
      MOCK_CONTEXT.membership.userId,
    );
    expect(publishContentDocument).toHaveBeenCalledExactlyOnceWith(
      MOCK_CONTEXT.tenant.id,
      MOCK_NEW_DOCUMENT_ID,
      MOCK_CONTENT_REVISION,
      MOCK_CONTEXT.membership.userId,
    );
    expect(result).toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      linkId: MOCK_NEW_DOCUMENT_ID,
    });
    expect(recordContentPublished).toHaveBeenCalledExactlyOnceWith(
      MOCK_CONTEXT.tenant.id,
      {
        rootId: MOCK_NEW_DOCUMENT_ID,
        documents: [expect.objectContaining({ id: MOCK_NEW_DOCUMENT_ID })],
        redirects: [],
      },
    );
  });

  it('refuses a malformed web address with the link type’s rule and writes nothing', async () => {
    const result = await save({
      ...MOCK_ADDRESS_DESTINATION,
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

    await expect(save(MOCK_PAGE_DESTINATION)).resolves.toEqual({
      outcome: ACTION_OUTCOME.INVALID,
      fieldErrors: {},
    });
    expect(saveContentDocumentDraft).not.toHaveBeenCalled();
  });

  it('reports a server error and logs it when publishing the new link fails', async () => {
    publishContentDocument.mockResolvedValue(errorResult(undefined));

    await expect(save(MOCK_ADDRESS_DESTINATION)).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      CONTENT_EDITOR_LOG.RICH_TEXT_LINK_SAVE_FAILED,
      expect.objectContaining({ documentId: MOCK_NEW_DOCUMENT_ID }),
    );
    expect(recordContentPublished).not.toHaveBeenCalled();
  });
});

import { faker } from '@faker-js/faker';
import {
  MOCK_LINK_URL,
  mockLinkDocument,
  mockLocalizedString,
} from '@platform/testing/content-editor/fixtures';
import {
  arrangeLinkStore,
  MOCK_LINK_EDITOR_CONTEXT,
  MOCK_MALFORMED_ADDRESS,
  publishedLinks,
} from '@platform/testing/content-editor/link-store';
import { MOCK_NEW_DOCUMENT_ID } from '@platform/testing/content-editor/list-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';
import { LINK_TYPE } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { errorResult } from '@shinefold/utils';

import { recordContentPublished } from './record-content-audit-event';
import { savePastedRichTextLinksAction } from './save-pasted-rich-text-links-action';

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

faker.seed(8913);

const MOCK_SAVED_LINK_ID = faker.string.uuid();
const MOCK_NEW_ADDRESS = faker.internet.url();

const {
  listContentDocuments,
  saveContentDocumentDraft,
  publishContentDocument,
} = vi.mocked(queries.contentDocuments);

describe(savePastedRichTextLinksAction, () => {
  const savePasted = (urls: string[]) =>
    savePastedRichTextLinksAction({ tenantId: MOCK_TENANT_ID, urls });

  beforeEach(() => {
    arrangeLinkStore();
    publishedLinks(
      mockLinkDocument({
        _id: MOCK_SAVED_LINK_ID,
        linkType: LINK_TYPE.EXTERNAL,
        url: mockLocalizedString(MOCK_LINK_URL),
        openInNewTab: false,
      }),
    );
  });

  it('reuses a saved address and creates and records one link for a repeated new one', async () => {
    const result = await savePasted([
      MOCK_LINK_URL,
      MOCK_NEW_ADDRESS,
      MOCK_NEW_ADDRESS,
    ]);

    expect(result).toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      linkIds: {
        [MOCK_LINK_URL]: MOCK_SAVED_LINK_ID,
        [MOCK_NEW_ADDRESS]: MOCK_NEW_DOCUMENT_ID,
      },
    });
    expect(saveContentDocumentDraft).toHaveBeenCalledExactlyOnceWith(
      MOCK_LINK_EDITOR_CONTEXT.tenant.id,
      expect.objectContaining({
        linkType: LINK_TYPE.EXTERNAL,
        openInNewTab: false,
        url: mockLocalizedString(MOCK_NEW_ADDRESS),
      }),
      undefined,
      MOCK_LINK_EDITOR_CONTEXT.membership.userId,
    );
    expect(recordContentPublished).toHaveBeenCalledExactlyOnceWith(
      MOCK_LINK_EDITOR_CONTEXT.tenant.id,
      expect.objectContaining({ rootId: MOCK_NEW_DOCUMENT_ID }),
    );
  });

  it('leaves out an address the link type refuses', async () => {
    const result = await savePasted([MOCK_LINK_URL, MOCK_MALFORMED_ADDRESS]);

    expect(result).toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      linkIds: { [MOCK_LINK_URL]: MOCK_SAVED_LINK_ID },
    });
  });

  it('reports a server error when a new link cannot be published', async () => {
    publishContentDocument.mockResolvedValue(errorResult(undefined));

    await expect(savePasted([MOCK_NEW_ADDRESS])).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
  });

  it('refuses an empty list without loading links', async () => {
    await expect(savePasted([])).resolves.toEqual({
      outcome: ACTION_OUTCOME.INVALID,
      fieldErrors: {},
    });
    expect(listContentDocuments).not.toHaveBeenCalled();
  });
});

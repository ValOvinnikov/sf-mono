import {
  CONTENT_SECTION,
  FOOTER_DOCUMENT_ID,
  FOOTER_TYPE,
  NAVIGATION_DOCUMENT_ID,
  NAVIGATION_TYPE,
} from '@platform/constants/content-editor';
import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import type { TLinkSetSection } from '@platform/constants/link-set-sections';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_CONTENT_REVISION,
  MOCK_LINK_TITLE,
  mockLinkDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockFooterDocument } from '@platform/testing/content-editor/footer-fixtures';
import { mockContentDocumentTranslation } from '@platform/testing/content-editor/guide-fixtures';
import { mockContentListRow } from '@platform/testing/content-editor/list-fixtures';
import {
  MOCK_MENU_LINK_ID,
  mockMenuEntry,
  mockNavigationDocument,
} from '@platform/testing/content-editor/navigation-fixtures';
import { mockPageListRow } from '@platform/testing/content-editor/page-tree-fixtures';
import { MOCK_SECTION_REVISION } from '@platform/testing/content-editor/publish-set-fixtures';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { LINK_DOCUMENT_TYPE } from '@platform/utils/link-document-type/link-document-type';
import {
  FOOTER_FINE_PRINT_FIELD,
  FOOTER_GROUPS_FIELD,
  FOOTER_SOCIAL_FIELD,
} from '@platform/utils/menu-items/footer-fields';
import {
  HEADER_ACTION_FIELD,
  MENU_ITEMS_FIELD,
} from '@platform/utils/menu-items/menu-items';
import { ACTION_OUTCOME } from '@shinefold/config';
import { PERSON_TYPE } from '@shinefold/config/constants';
import { validateContentDocument } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';
import { okResult } from '@shinefold/utils';

import { publishLinkSetAction } from './publish-link-set-action';

vi.mock('@platform/server/audit/record-audit-event');
vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/build-content-model-context');
vi.mock('@platform/utils/env/env');
vi.mock('./revalidate-content');
vi.mock('@shinefold/config/content-model', async (importOriginal) => ({
  ...(await importOriginal()),
  validateContentDocument: vi.fn(),
}));
vi.mock('@shinefold/db');

const MOCK_CONTEXT = mockMembershipContext(
  mockReadyTenant({ id: MOCK_TENANT_ID }),
);
const MOCK_NAVIGATION = mockNavigationDocument({
  _id: NAVIGATION_DOCUMENT_ID,
  [MENU_ITEMS_FIELD]: [mockMenuEntry()],
  [HEADER_ACTION_FIELD]: undefined,
});
const MOCK_LINK = mockLinkDocument({
  _id: MOCK_MENU_LINK_ID,
  _type: LINK_DOCUMENT_TYPE,
});
const MOCK_TRANSLATION_ID = mockContentDocumentTranslation().id;
const MOCK_PERSON_PAGE = mockPageListRow({ type: PERSON_TYPE });

const contentDocuments = vi.mocked(queries.contentDocuments);

const publish = (
  isEverywhere = false,
  section: TLinkSetSection = CONTENT_SECTION.NAVIGATION,
) =>
  publishLinkSetAction(MOCK_TENANT_ID, section, {
    revision: MOCK_CONTENT_REVISION,
    memberRevisions: { [MOCK_MENU_LINK_ID]: MOCK_SECTION_REVISION },
    isEverywhere,
  });

const linkUsedBy = (...referrers: ReturnType<typeof mockPageListRow>[]) =>
  contentDocuments.listContentDocumentUses.mockResolvedValue({
    [MOCK_MENU_LINK_ID]: { referrers, templatePages: [] },
  });

describe(publishLinkSetAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_CONTEXT);
    vi.mocked(validateContentDocument).mockReturnValue([]);
    contentDocuments.getContentDocument.mockResolvedValue(
      mockStoredContentDocument({ document: MOCK_NAVIGATION }),
    );
    contentDocuments.getContentDocuments.mockResolvedValue([
      mockStoredContentDocument({
        document: MOCK_LINK,
        revision: MOCK_SECTION_REVISION,
      }),
    ]);
    contentDocuments.listContentDocumentRows.mockResolvedValue([
      mockContentListRow({ id: NAVIGATION_DOCUMENT_ID, type: NAVIGATION_TYPE }),
      mockContentListRow({ id: MOCK_MENU_LINK_ID, type: LINK_DOCUMENT_TYPE }),
    ]);
    contentDocuments.listContentDocumentTranslations.mockResolvedValue([]);
    linkUsedBy();
    contentDocuments.publishContentDocuments.mockImplementation(
      async (_tenantId, listed) =>
        okResult({
          documents: listed.map(({ id, revision }) => ({
            id,
            revision: revision + 1,
            before: undefined,
            after: id === MOCK_MENU_LINK_ID ? MOCK_LINK : MOCK_NAVIGATION,
          })),
          redirects: [],
        }),
    );
  });

  it('publishes the menu and its changed link together', async () => {
    await publish();

    expect(
      contentDocuments.publishContentDocuments,
    ).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      [
        { id: NAVIGATION_DOCUMENT_ID, revision: MOCK_CONTENT_REVISION },
        { id: MOCK_MENU_LINK_ID, revision: MOCK_SECTION_REVISION },
      ],
      MOCK_CONTEXT.membership.userId,
      undefined,
    );
  });

  it('publishes the footer and its changed small-print link together', async () => {
    contentDocuments.getContentDocument.mockResolvedValue(
      mockStoredContentDocument({
        document: mockFooterDocument({
          [FOOTER_GROUPS_FIELD]: [],
          [FOOTER_SOCIAL_FIELD]: [],
          [FOOTER_FINE_PRINT_FIELD]: [mockMenuEntry()],
        }),
      }),
    );
    contentDocuments.listContentDocumentRows.mockResolvedValue([
      mockContentListRow({ id: FOOTER_DOCUMENT_ID, type: FOOTER_TYPE }),
      mockContentListRow({ id: MOCK_MENU_LINK_ID, type: LINK_DOCUMENT_TYPE }),
    ]);

    await publish(false, CONTENT_SECTION.FOOTER);

    expect(
      contentDocuments.publishContentDocuments,
    ).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      [
        { id: FOOTER_DOCUMENT_ID, revision: MOCK_CONTENT_REVISION },
        { id: MOCK_MENU_LINK_ID, revision: MOCK_SECTION_REVISION },
      ],
      MOCK_CONTEXT.membership.userId,
      undefined,
    );
  });

  it('does not count the menu itself as another place the link is used', async () => {
    linkUsedBy(
      mockPageListRow({ id: NAVIGATION_DOCUMENT_ID, type: NAVIGATION_TYPE }),
    );

    await expect(publish()).resolves.toMatchObject({
      outcome: ACTION_OUTCOME.SUCCESS,
    });
  });

  it('asks first when the menu in another language uses the link', async () => {
    linkUsedBy(
      mockPageListRow({ id: MOCK_TRANSLATION_ID, type: NAVIGATION_TYPE }),
    );
    contentDocuments.listContentDocumentTranslations.mockResolvedValue([
      mockContentDocumentTranslation({ id: MOCK_TRANSLATION_ID }),
    ]);

    await expect(publish()).resolves.toMatchObject({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_PUBLISH_REFUSAL.SHARED_CHANGES,
    });
  });

  describe('when the link is live on another document', () => {
    beforeEach(() => {
      linkUsedBy(MOCK_PERSON_PAGE);
    });

    it('names it, and publishes nothing', async () => {
      await expect(publish()).resolves.toEqual({
        outcome: ACTION_OUTCOME.REFUSED,
        reason: CONTENT_PUBLISH_REFUSAL.SHARED_CHANGES,
        sharedChanges: [
          {
            id: MOCK_MENU_LINK_ID,
            type: LINK_DOCUMENT_TYPE,
            title: MOCK_LINK_TITLE,
            pages: [
              {
                id: MOCK_PERSON_PAGE.id,
                type: PERSON_TYPE,
                title: MOCK_PERSON_PAGE.title,
              },
            ],
          },
        ],
      });
      expect(contentDocuments.publishContentDocuments).not.toHaveBeenCalled();
    });

    it('publishes everywhere when told to', async () => {
      await expect(publish(true)).resolves.toMatchObject({
        outcome: ACTION_OUTCOME.SUCCESS,
      });
    });
  });
});

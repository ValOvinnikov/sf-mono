import type { TDocumentDuplicate } from '@platform/components/features/content-editor/content-document-form';
import type { TContentEditorViewProps } from '@platform/components/features/content-editor/content-editor-view/content-editor-view';
import { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import messages from '@platform/i18n/messages/en.json';
import type { TCreateContentDocument } from '@platform/server/content/create-content-document-action';
import type { TLoadContentDraft } from '@platform/server/content/load-content-draft-action';
import type { TSaveContentDraftResult } from '@platform/server/content/save-content-draft-result';
import type { TContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import { screen } from '@platform/testing/custom-render';
import { MOCK_TENANT_DOMAIN } from '@platform/testing/tenants/tenant-identity';
import type { TReferencedDocuments } from '@platform/utils/reference-candidate/reference-candidate';
import { adminRoutes } from '@platform/utils/routes/routes';
import { ACTION_OUTCOME } from '@shinefold/config';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TReasonValues } from '@shinefold/config/types';
import type { UserEvent } from '@testing-library/user-event';

import {
  mockPublishContent,
  mockRevertContent,
  mockSaveContentDraft,
  mockDocumentCreated,
} from './action-fixtures';
import {
  MOCK_CONTENT_MODEL_CONTEXT,
  MOCK_CONTENT_REVISION,
  MOCK_LINK_TITLE,
  mockLinkDocument,
} from './fixtures';
import { MOCK_NEW_DOCUMENT_ID } from './list-fixtures';
import { mockContentReferences } from './reference-fixtures';

export const mockContentEditorDocument = (
  overrides: Partial<TContentEditorDocument> = {},
): TContentEditorDocument => ({
  document: mockLinkDocument(),
  revision: MOCK_CONTENT_REVISION,
  status: CONTENT_DOCUMENT_STATUS.PUBLISHED,
  ...overrides,
});

export const mockLoadContentDraft = (
  loaded: TContentEditorDocument = mockContentEditorDocument(),
  referencedDocuments: TReferencedDocuments = {},
) =>
  vi.fn<TLoadContentDraft>(async () => ({
    outcome: ACTION_OUTCOME.SUCCESS,
    loaded,
    referencedDocuments,
  }));

export const MOCK_DRAFT_NOT_FOUND = {
  outcome: ACTION_OUTCOME.REFUSED,
  reason: CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND,
} as const;

export const mockChangedElsewhere = (values: TReasonValues = {}) =>
  ({
    outcome: ACTION_OUTCOME.REFUSED,
    reason: CONTENT_DRAFT_SAVE_REFUSAL.CHANGED_ELSEWHERE,
    values,
  }) satisfies TSaveContentDraftResult;

export const MOCK_TITLE_EDIT = createMockFaker(8417).string.alpha(1);
export const MOCK_EDITED_LINK_DOCUMENT = mockLinkDocument({
  title: `${MOCK_LINK_TITLE}${MOCK_TITLE_EDIT}`,
});
export const LINK_TITLE_FIELD_NAME = {
  name: messages.contentModel.link.fields.title.label,
};

export const typeInLinkTitle = async (user: UserEvent) => {
  const titleInput = screen.getByRole('textbox', LINK_TITLE_FIELD_NAME);
  await user.type(titleInput, MOCK_TITLE_EDIT);
};

const newDocumentCreated = async () =>
  mockDocumentCreated(MOCK_NEW_DOCUMENT_ID);

export const mockCreateContentDocument = () =>
  vi.fn<TCreateContentDocument>(newDocumentCreated);

export const mockDuplicateContentDocument = () =>
  vi.fn<TDocumentDuplicate['request']>(newDocumentCreated);

export const mockContentEditorViewProps = (): TContentEditorViewProps => ({
  loaded: mockContentEditorDocument(),
  actions: {
    saveDraft: mockSaveContentDraft(),
    publishContent: mockPublishContent(),
    loadDraft: mockLoadContentDraft(),
    createContent: mockCreateContentDocument(),
    revert: {
      unpublish: mockRevertContent(),
      discardChanges: mockRevertContent(),
    },
  },
  setup: {
    context: MOCK_CONTENT_MODEL_CONTEXT,
    references: mockContentReferences(),
    site: { address: MOCK_TENANT_DOMAIN, currency: undefined },
  },
  archivedAt: undefined,
  links: {
    list: adminRoutes.dashboardContent(CONTENT_SECTION.LINKS),
    back: {
      href: adminRoutes.dashboardContent(CONTENT_SECTION.LINKS),
      label: messages.contentEditor.sections.links.name,
    },
    preview: adminRoutes.draftPreview(
      adminRoutes.dashboardDraftPreviews(),
      MOCK_LINK_TITLE,
    ),
    previewBasePath: adminRoutes.dashboardDraftPreviews(),
  },
});

import type { TContentEditorViewProps } from '@platform/components/features/content-editor/content-editor-view/content-editor-view';
import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import messages from '@platform/i18n/messages/en.json';
import type { TCreateContentDocument } from '@platform/server/content/create-content-document-action';
import type { TLoadContentDraft } from '@platform/server/content/load-content-draft-action';
import type { TContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import { MOCK_TENANT_DOMAIN } from '@platform/testing/tenants/tenant-identity';
import { adminRoutes } from '@platform/utils/routes/routes';
import { ACTION_OUTCOME } from '@shinefold/config';

import {
  MOCK_CONTENT_MODEL_CONTEXT,
  MOCK_CONTENT_REVISION,
  mockLinkDocument,
  mockPublishContent,
  mockSaveContentDraft,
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
) =>
  vi.fn<TLoadContentDraft>(async () => ({
    outcome: ACTION_OUTCOME.SUCCESS,
    loaded,
  }));

export const mockCreateContentDocument = () =>
  vi.fn<TCreateContentDocument>(async () => ({
    outcome: ACTION_OUTCOME.SUCCESS,
    id: MOCK_NEW_DOCUMENT_ID,
  }));

export const mockContentEditorViewProps = (): TContentEditorViewProps => ({
  section: CONTENT_SECTION.LINKS,
  loaded: mockContentEditorDocument(),
  actions: {
    saveDraft: mockSaveContentDraft(),
    publishContent: mockPublishContent(),
    loadDraft: mockLoadContentDraft(),
    createContent: mockCreateContentDocument(),
  },
  context: MOCK_CONTENT_MODEL_CONTEXT,
  references: mockContentReferences(),
  site: { address: MOCK_TENANT_DOMAIN, currency: undefined },
  archivedAt: undefined,
  back: {
    href: adminRoutes.dashboardContent(CONTENT_SECTION.LINKS),
    label: messages.contentEditor.sections.links.name,
  },
});

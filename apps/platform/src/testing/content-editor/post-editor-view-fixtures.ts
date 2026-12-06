import type { TPostEditorViewProps } from '@platform/components/features/content-editor/post-editor-view/post-editor-view';
import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import messages from '@platform/i18n/messages/en.json';
import {
  mockContentEditorDocument,
  mockContentEditorViewProps,
} from '@platform/testing/content-editor/editor-view-fixtures';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  mockPostDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  mockInPlaceActions,
  mockModulePickerActions,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPostAiAssistSetup } from '@platform/testing/content-editor/post-ai-assist-fixtures';
import { mockUnsettledPostNewsletterSetup } from '@platform/testing/content-editor/post-newsletter-fixtures';
import { mockPostSummarySetup } from '@platform/testing/content-editor/post-summary-fixtures';
import { mockPublishSetActions } from '@platform/testing/content-editor/publish-set-fixtures';
import { adminRoutes } from '@platform/utils/routes/routes';

export const MOCK_POST_PREVIEW_HREF = adminRoutes.draftPreview(
  adminRoutes.dashboardDraftPreviews(),
  MOCK_CONTENT_DOCUMENT_ID,
);

export const mockPostEditorActions = (
  overrides: Partial<TPostEditorViewProps['actions']> = {},
): TPostEditorViewProps['actions'] => ({
  ...mockContentEditorViewProps().actions,
  publishSet: mockPublishSetActions(),
  ...overrides,
});

export const mockPostEditorViewProps = (): TPostEditorViewProps => ({
  ...mockContentEditorViewProps(),
  actions: mockPostEditorActions(),
  loaded: mockContentEditorDocument({
    document: mockPostDocument(),
    status: CONTENT_DOCUMENT_STATUS.DRAFT,
  }),
  links: {
    list: adminRoutes.dashboardContent(CONTENT_SECTION.POSTS),
    back: {
      href: adminRoutes.dashboardContent(CONTENT_SECTION.POSTS),
      label: messages.contentEditor.sections.posts.name,
    },
    preview: MOCK_POST_PREVIEW_HREF,
  },
  post: {
    summary: mockPostSummarySetup(),
    newsletter: mockUnsettledPostNewsletterSetup(),
    aiAssist: mockPostAiAssistSetup(),
  },
  sections: {
    moduleUses: {},
    inPlaceActions: mockInPlaceActions(),
    pickerActions: mockModulePickerActions(),
    template: undefined,
  },
});

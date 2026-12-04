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
import { mockUnsettledPostNewsletterSetup } from '@platform/testing/content-editor/post-newsletter-fixtures';
import { mockPostSummarySetup } from '@platform/testing/content-editor/post-summary-fixtures';
import { adminRoutes } from '@platform/utils/routes/routes';

export const MOCK_POST_PREVIEW_HREF = adminRoutes.dashboardDraftPreview(
  MOCK_CONTENT_DOCUMENT_ID,
);

export const mockPostEditorViewProps = (): TPostEditorViewProps => ({
  ...mockContentEditorViewProps(),
  loaded: mockContentEditorDocument({
    document: mockPostDocument(),
    status: CONTENT_DOCUMENT_STATUS.DRAFT,
  }),
  links: {
    back: {
      href: adminRoutes.dashboardContent(CONTENT_SECTION.POSTS),
      label: messages.contentEditor.sections.posts.name,
    },
    preview: MOCK_POST_PREVIEW_HREF,
  },
  summary: mockPostSummarySetup(),
  newsletter: mockUnsettledPostNewsletterSetup(),
  sections: {
    moduleUses: {},
    inPlaceActions: mockInPlaceActions(),
    pickerActions: mockModulePickerActions(),
    template: undefined,
  },
});

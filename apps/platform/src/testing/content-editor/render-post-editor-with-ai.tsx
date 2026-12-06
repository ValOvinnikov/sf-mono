import {
  PostEditorView,
  type TPostEditorViewProps,
} from '@platform/components/features/content-editor/post-editor-view/post-editor-view';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { mockContentEditorDocument } from '@platform/testing/content-editor/editor-view-fixtures';
import { mockPostDocument } from '@platform/testing/content-editor/fixtures';
import { mockPostAiAssistSetup } from '@platform/testing/content-editor/post-ai-assist-fixtures';
import {
  mockPostEditorActions,
  mockPostEditorViewProps,
} from '@platform/testing/content-editor/post-editor-view-fixtures';
import { mockPostSummarySetup } from '@platform/testing/content-editor/post-summary-fixtures';
import { customRender } from '@platform/testing/custom-render';
import type { TContentDocument } from '@shinefold/config/types';

type TRenderPostEditorWithAi = {
  aiAssist?: ReturnType<typeof mockPostAiAssistSetup>;
  summary?: ReturnType<typeof mockPostSummarySetup>;
  document?: TContentDocument;
  actions?: Partial<TPostEditorViewProps['actions']>;
  setup?: Partial<TPostEditorViewProps['setup']>;
};

export const renderPostEditorWithAi = ({
  aiAssist = mockPostAiAssistSetup(),
  summary = mockPostSummarySetup(),
  document = mockPostDocument(),
  actions,
  setup,
}: TRenderPostEditorWithAi = {}) => {
  const props = mockPostEditorViewProps();
  customRender(
    PostEditorView,
    props,
  )({
    setup: { ...props.setup, ...setup },
    loaded: mockContentEditorDocument({
      document,
      status: CONTENT_DOCUMENT_STATUS.DRAFT,
    }),
    actions: mockPostEditorActions(actions),
    post: { ...props.post, summary, aiAssist },
  });
  return { aiAssist, summary };
};

import { PostAiAssistProvider } from '@platform/components/features/content-editor/post-ai-assist-provider';
import {
  type TPostSummaryControl,
  usePostSummary,
} from '@platform/components/features/content-editor/post-editor-view/use-post-summary';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { mockPostAiAssistSetup } from '@platform/testing/content-editor/post-ai-assist-fixtures';
import { mockPostSummarySetup } from '@platform/testing/content-editor/post-summary-fixtures';
import type { ReactNode } from 'react';
import { isFunction } from 'remeda';

type TPostAiAssistCellProps = {
  summary?: ReturnType<typeof mockPostSummarySetup>;
  aiAssist?: ReturnType<typeof mockPostAiAssistSetup>;
  children: ReactNode | ((summary: TPostSummaryControl) => ReactNode);
};

export const PostAiAssistCell = ({
  summary = mockPostSummarySetup(),
  aiAssist = mockPostAiAssistSetup(),
  children,
}: TPostAiAssistCellProps) => {
  const control = usePostSummary(summary, MOCK_CONTENT_DOCUMENT_ID);

  return (
    <PostAiAssistProvider summary={control} setup={aiAssist}>
      {isFunction(children) ? children(control) : children}
    </PostAiAssistProvider>
  );
};

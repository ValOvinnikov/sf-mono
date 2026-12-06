import { PostAiAssistProvider } from '@platform/components/features/content-editor/post-ai-assist-provider';
import {
  type TPostSummaryControl,
  usePostSummary,
} from '@platform/components/features/content-editor/post-editor-view/use-post-summary';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { mockPostAiAssistSetup } from '@platform/testing/content-editor/post-ai-assist-fixtures';
import { mockPostSummarySetup } from '@platform/testing/content-editor/post-summary-fixtures';
import type { ReactNode } from 'react';

export type TAiBoardCellProps = {
  cell: string;
  width: number;
  summary?: ReturnType<typeof mockPostSummarySetup>;
  aiAssist?: ReturnType<typeof mockPostAiAssistSetup>;
  children: (summary: TPostSummaryControl) => ReactNode;
};

export const AiBoardCell = ({
  cell,
  width,
  summary = mockPostSummarySetup(),
  aiAssist = mockPostAiAssistSetup(),
  children,
}: TAiBoardCellProps) => {
  const control = usePostSummary(summary, MOCK_CONTENT_DOCUMENT_ID);

  return (
    <div data-testid={cell} style={{ width }}>
      <PostAiAssistProvider summary={control} setup={aiAssist}>
        {children(control)}
      </PostAiAssistProvider>
    </div>
  );
};

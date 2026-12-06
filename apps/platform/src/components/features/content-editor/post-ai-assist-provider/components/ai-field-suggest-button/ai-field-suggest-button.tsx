'use client';

import { AiSuggestButton } from '@platform/components/features/content-editor/post-ai-assist-provider/components/ai-suggest-button/ai-suggest-button';
import { usePostAiAssist } from '@platform/components/features/content-editor/post-ai-assist-provider/post-ai-assist-context';
import type { TAiSuggestPlacement } from '@platform/constants/ai-assistance';
import type { TAiSuggestField } from '@platform/constants/post-editor';

type TAiFieldSuggestButtonProps = {
  field: TAiSuggestField;
  placement: TAiSuggestPlacement;
};

export const AiFieldSuggestButton = ({
  field,
  placement,
}: TAiFieldSuggestButtonProps) => {
  const { ai, usedUpIdOf } = usePostAiAssist();

  return (
    <AiSuggestButton
      field={field}
      placement={placement}
      isWriting={ai.isWriting(field)}
      hasSuggestion={ai.hasSuggestion(field)}
      usedUpId={usedUpIdOf(field)}
      onSuggest={() => void ai.suggest([field])}
    />
  );
};

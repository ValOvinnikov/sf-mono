import type { TContentFieldAssist } from '@platform/components/features/content-editor/content-document-form';
import { AI_SUGGEST_PLACEMENT } from '@platform/constants/ai-assistance';
import { FIELD_TINT } from '@platform/constants/field-tint';
import type { TAiTextField } from '@platform/constants/post-editor';

import { AiFieldFooter } from './components/ai-field-footer/ai-field-footer';
import { AiSuggestButton } from './components/ai-suggest-button/ai-suggest-button';
import { AiSuggestedBadge } from './components/ai-suggested-badge/ai-suggested-badge';
import type { TPostAiFields } from './use-post-ai-fields';

type TAiFieldAssistSource = {
  field: TAiTextField;
  ai: TPostAiFields;
  placeholder: string;
};

const tintOf = (isWriting: boolean, isSuggested: boolean) => {
  if (isWriting) return FIELD_TINT.WRITING;
  return isSuggested ? FIELD_TINT.SUGGESTED : undefined;
};

export const toAiFieldAssist = ({
  field,
  ai,
  placeholder,
}: TAiFieldAssistSource): TContentFieldAssist => {
  const isWriting = ai.isWriting(field);
  const isSuggested = ai.isMarked(field) && !isWriting;

  return {
    badge: isSuggested && <AiSuggestedBadge />,
    actions: ai.canSuggest(field) && (
      <AiSuggestButton field={field} placement={AI_SUGGEST_PLACEMENT.HEADER} />
    ),
    footer: <AiFieldFooter field={field} />,
    control: {
      tint: tintOf(isWriting, isSuggested),
      isReadOnly: isWriting,
      placeholder,
    },
    onType: () => ai.typed(field),
  };
};

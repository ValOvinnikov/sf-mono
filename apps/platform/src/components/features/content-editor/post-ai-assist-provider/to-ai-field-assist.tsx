import type { TContentFieldAssist } from '@platform/components/features/content-editor/content-document-form';
import { AI_SUGGEST_PLACEMENT } from '@platform/constants/ai-assistance';
import { FIELD_TINT } from '@platform/constants/field-tint';
import type { TAiSuggestField } from '@platform/constants/post-editor';
import { AI_ASSIST_FIELD } from '@shinefold/config/constants';

import { AiFieldFooter } from './components/ai-field-footer/ai-field-footer';
import { AiFieldSuggestButton } from './components/ai-field-suggest-button/ai-field-suggest-button';
import { AiSuggestedBadge } from './components/ai-suggested-badge/ai-suggested-badge';
import { AiSuggestedTags } from './components/ai-suggested-tags/ai-suggested-tags';
import type { TPostAiFields } from './use-post-ai-fields';

type TAiFieldAssistSource = {
  field: TAiSuggestField;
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
      <AiFieldSuggestButton
        field={field}
        placement={AI_SUGGEST_PLACEMENT.HEADER}
      />
    ),
    footer: (
      <>
        <AiFieldFooter field={field} />
        {field === AI_ASSIST_FIELD.TAGS && <AiSuggestedTags />}
      </>
    ),
    control: {
      tint: tintOf(isWriting, isSuggested),
      isReadOnly: isWriting,
      placeholder,
    },
    onType: () => ai.typed(field),
  };
};

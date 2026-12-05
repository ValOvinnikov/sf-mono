import type { TContentFieldAssist } from '@platform/components/features/content-editor/content-document-form';
import { AI_SUGGEST_PLACEMENT } from '@platform/constants/ai-assistance';
import type { TAiTextField } from '@platform/constants/post-editor';
import type { TMaybeUndefined } from '@shinefold/config/types';

import { aiFieldControlVariants } from './ai-field-control-variants';
import { AiFieldFooter } from './components/ai-field-footer/ai-field-footer';
import { AiSuggestButton } from './components/ai-suggest-button/ai-suggest-button';
import { AiSuggestedBadge } from './components/ai-suggested-badge/ai-suggested-badge';
import type { TPostAiFields } from './use-post-ai-fields';

type TAiFieldAssistSource = {
  field: TAiTextField;
  ai: TPostAiFields;
  usedUpId: string;
  plansHref: TMaybeUndefined<string>;
  placeholder: string;
};

export const toAiFieldAssist = ({
  field,
  ai,
  usedUpId,
  plansHref,
  placeholder,
}: TAiFieldAssistSource): TContentFieldAssist => {
  const isWriting = ai.isWriting(field);
  const isSuggested = ai.isMarked(field) && !isWriting;

  return {
    badge: isSuggested && <AiSuggestedBadge />,
    actions: ai.canSuggest(field) && (
      <AiSuggestButton
        field={field}
        placement={AI_SUGGEST_PLACEMENT.HEADER}
        ai={ai}
        usedUpId={usedUpId}
      />
    ),
    footer: (
      <AiFieldFooter
        field={field}
        ai={ai}
        usedUpId={usedUpId}
        plansHref={plansHref}
      />
    ),
    control: {
      className: aiFieldControlVariants({ isSuggested, isWriting }),
      isReadOnly: isWriting,
      placeholder,
    },
    onType: () => ai.typed(field),
  };
};

'use client';

import { usePostAiAssist } from '@platform/components/features/content-editor/post-ai-assist-provider/post-ai-assist-context';
import { AiMark } from '@platform/components/shared/ai-mark';
import { Button } from '@platform/components/shared/button';
import {
  AI_SUGGEST_PLACEMENT,
  type TAiSuggestPlacement,
} from '@platform/constants/ai-assistance';
import { SIZE } from '@shinefold/config';
import type { TAiAssistField } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';

import { aiSuggestButtonVariants } from './ai-suggest-button-variants';

type TAiSuggestButtonProps = {
  field: TAiAssistField;
  placement: TAiSuggestPlacement;
  isWriting: boolean;
  hasSuggestion: boolean;
  usedUpId: string;
  onSuggest: () => void;
};

export const AiSuggestButton = ({
  field,
  placement,
  isWriting,
  hasSuggestion,
  usedUpId,
  onSuggest,
}: TAiSuggestButtonProps) => {
  const t = useTranslations('postEditor.aiAssist');
  const {
    ai: { isUsedUp },
  } = usePostAiAssist();
  const isAgain = hasSuggestion && !isUsedUp;
  const isRow = placement === AI_SUGGEST_PLACEMENT.ROW;

  const label = () => {
    if (!isAgain) return t('suggest');
    return isRow ? t('againShort') : t('suggestAgain');
  };
  const name = isAgain
    ? t('suggestAgainLabel', { field })
    : t('suggestLabel', { field });

  return (
    <Button
      size={SIZE.XS}
      hasMinWidth={true}
      hasPendingRoom={false}
      isPending={isWriting}
      hasPendingSpark={true}
      pendingLabel={t('writing')}
      hasPendingStatus={false}
      isAriaDisabled={isUsedUp}
      aria-describedby={isUsedUp ? usedUpId : undefined}
      aria-label={name}
      onClick={onSuggest}
      className={aiSuggestButtonVariants({
        placement,
        isEndOfRow: isRow && isAgain,
      })}
    >
      <AiMark size={isRow ? SIZE.XS : SIZE.SM} />
      {label()}
    </Button>
  );
};

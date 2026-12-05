'use client';

import { usePostAiAssist } from '@platform/components/features/content-editor/post-ai-assist-provider/post-ai-assist-context';
import { AiMark } from '@platform/components/shared/ai-mark';
import { Button } from '@platform/components/shared/button';
import {
  AI_SUGGEST_PLACEMENT,
  type TAiSuggestPlacement,
} from '@platform/constants/ai-assistance';
import type { TAiTextField } from '@platform/constants/post-editor';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { aiSuggestButtonVariants } from './ai-suggest-button-variants';

type TAiSuggestButtonProps = {
  field: TAiTextField;
  placement: TAiSuggestPlacement;
};

export const AiSuggestButton = ({
  field,
  placement,
}: TAiSuggestButtonProps) => {
  const t = useTranslations('postEditor.aiAssist');
  const { ai, usedUpIdOf } = usePostAiAssist();
  const isWriting = ai.isWriting(field);
  const isAgain = ai.isMarked(field) && !ai.isUsedUp;
  const isRow = placement === AI_SUGGEST_PLACEMENT.ROW;

  const label = () => {
    if (isWriting) return t('writing');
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
      isAriaDisabled={ai.isUsedUp}
      aria-describedby={ai.isUsedUp ? usedUpIdOf(field) : undefined}
      aria-label={isWriting ? undefined : name}
      onClick={() => void ai.suggest([field])}
      className={aiSuggestButtonVariants({
        placement,
        isEndOfRow: isRow && isAgain,
      })}
    >
      {!isWriting && <AiMark size={isRow ? SIZE.XS : SIZE.SM} />}
      {label()}
    </Button>
  );
};

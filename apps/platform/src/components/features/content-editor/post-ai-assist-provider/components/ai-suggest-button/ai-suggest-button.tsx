'use client';

import type { TPostAiFields } from '@platform/components/features/content-editor/post-ai-assist-provider/use-post-ai-fields';
import { AiMark } from '@platform/components/shared/ai-mark';
import { Button } from '@platform/components/shared/button';
import { Spinner } from '@platform/components/shared/spinner';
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
  ai: TPostAiFields;
  usedUpId: string;
};

export const AiSuggestButton = ({
  field,
  placement,
  ai,
  usedUpId,
}: TAiSuggestButtonProps) => {
  const t = useTranslations('postEditor.aiAssist');
  const isWriting = ai.isWriting(field);
  const isAgain = ai.isMarked(field) && !ai.isUsedUp;
  const isRow = placement === AI_SUGGEST_PLACEMENT.ROW;
  const className = aiSuggestButtonVariants({
    placement,
    isEndOfRow: isRow && isAgain,
  });

  if (isWriting) {
    return (
      <Button size={SIZE.XS} isAriaDisabled={true} className={className}>
        <span aria-hidden={true}>
          <Spinner label="" size={SIZE.SM} hasSpark={true} />
        </span>
        {t('writing')}
      </Button>
    );
  }

  const label = () => {
    if (!isAgain) return t('suggest');
    return isRow ? t('againShort') : t('suggestAgain');
  };

  return (
    <Button
      size={SIZE.XS}
      isAriaDisabled={ai.isUsedUp}
      aria-describedby={ai.isUsedUp ? usedUpId : undefined}
      aria-label={
        isAgain
          ? t('suggestAgainLabel', { field })
          : t('suggestLabel', { field })
      }
      onClick={() => void ai.suggest([field])}
      className={className}
    >
      <AiMark size={SIZE.SM} />
      {label()}
    </Button>
  );
};

'use client';

import { AiAssistNotes } from '@platform/components/features/content-editor/post-ai-assist-provider/components/ai-assist-notes/ai-assist-notes';
import { AiFieldSuggestButton } from '@platform/components/features/content-editor/post-ai-assist-provider/components/ai-field-suggest-button/ai-field-suggest-button';
import { usePostAiAssist } from '@platform/components/features/content-editor/post-ai-assist-provider/post-ai-assist-context';
import { Button } from '@platform/components/shared/button';
import { AI_SUGGEST_PLACEMENT } from '@platform/constants/ai-assistance';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type { TAiSuggestField } from '@platform/constants/post-editor';
import { focusFieldEntry } from '@platform/utils/focus-field-entry/focus-field-entry';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import type { MouseEvent } from 'react';

import { aiFieldFooterVariants } from './ai-field-footer-variants';

type TAiFieldFooterProps = {
  field: TAiSuggestField;
};

export const AiFieldFooter = ({ field }: TAiFieldFooterProps) => {
  const t = useTranslations('postEditor.aiAssist');
  const { ai, usedUpIdOf } = usePostAiAssist();
  const settle =
    (action: (each: TAiSuggestField) => void) =>
    ({ currentTarget }: MouseEvent<HTMLButtonElement>) => {
      focusFieldEntry(currentTarget);
      action(field);
    };
  const isMarked = ai.isMarked(field) && !ai.isWriting(field);
  const canSuggest = ai.canSuggest(field);

  return (
    <>
      {(canSuggest || isMarked) && (
        <div className={aiFieldFooterVariants({ isPhoneOnly: !isMarked })}>
          {isMarked && (
            <>
              <Button
                size={SIZE.XS}
                hasPendingRoom={false}
                onClick={settle(ai.keep)}
              >
                {t('keep')}
              </Button>
              <Button
                size={SIZE.XS}
                variant={BUTTON_VARIANT.GHOST}
                hasPendingRoom={false}
                onClick={settle(ai.clear)}
              >
                {t('clear')}
              </Button>
            </>
          )}
          {canSuggest && (
            <AiFieldSuggestButton
              field={field}
              placement={AI_SUGGEST_PLACEMENT.ROW}
            />
          )}
        </div>
      )}
      <AiAssistNotes
        field={field}
        isWriting={ai.isWriting(field)}
        hasFailed={ai.hasFailed(field)}
        canSuggest={canSuggest}
        usedUpId={usedUpIdOf(field)}
      />
    </>
  );
};

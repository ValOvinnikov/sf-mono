'use client';

import { AiSuggestButton } from '@platform/components/features/content-editor/post-ai-assist-provider/components/ai-suggest-button/ai-suggest-button';
import { usePostAiAssist } from '@platform/components/features/content-editor/post-ai-assist-provider/post-ai-assist-context';
import { Button } from '@platform/components/shared/button';
import { TextLink } from '@platform/components/shared/text-link';
import {
  AI_SUGGEST_PLACEMENT,
  AI_USED_UP_TEST_ID,
} from '@platform/constants/ai-assistance';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type { TAiSuggestField } from '@platform/constants/post-editor';
import { allowanceResetsOn } from '@platform/utils/allowance-resets-on/allowance-resets-on';
import { focusFieldEntry } from '@platform/utils/focus-field-entry/focus-field-entry';
import { SIZE } from '@shinefold/config';
import { useFormatter, useTranslations } from 'next-intl';
import type { MouseEvent } from 'react';

import { aiFieldFooterVariants } from './ai-field-footer-variants';

type TAiFieldFooterProps = {
  field: TAiSuggestField;
};

export const AiFieldFooter = ({ field }: TAiFieldFooterProps) => {
  const t = useTranslations('postEditor.aiAssist');
  const format = useFormatter();
  const { ai, plansHref, usedUpIdOf } = usePostAiAssist();
  const settle =
    (action: (each: TAiSuggestField) => void) =>
    ({ currentTarget }: MouseEvent<HTMLButtonElement>) => {
      focusFieldEntry(currentTarget);
      action(field);
    };
  const isMarked = ai.isMarked(field) && !ai.isWriting(field);
  const canSuggest = ai.canSuggest(field);
  const { row, status, failed, usedUp } = aiFieldFooterVariants({
    isPhoneOnly: !isMarked,
  });

  return (
    <>
      {(canSuggest || isMarked) && (
        <div className={row()}>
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
            <AiSuggestButton
              field={field}
              placement={AI_SUGGEST_PLACEMENT.ROW}
            />
          )}
        </div>
      )}
      <span role={ARIA_ROLE.STATUS} className={status()}>
        {ai.isWriting(field) ? t('writingStatus', { field }) : ''}
      </span>
      {ai.hasFailed(field) && (
        <span role={ARIA_ROLE.ALERT} className={failed()}>
          {t('failed')}
        </span>
      )}
      {canSuggest && ai.isUsedUp && (
        <span
          id={usedUpIdOf(field)}
          data-testid={AI_USED_UP_TEST_ID}
          className={usedUp()}
        >
          {t('usedUp', { date: allowanceResetsOn(format) })}{' '}
          {plansHref && <TextLink href={plansHref}>{t('plansLink')}</TextLink>}
        </span>
      )}
    </>
  );
};

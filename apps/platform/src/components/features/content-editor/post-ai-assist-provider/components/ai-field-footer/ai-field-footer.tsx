'use client';

import { AiSuggestButton } from '@platform/components/features/content-editor/post-ai-assist-provider/components/ai-suggest-button/ai-suggest-button';
import type { TPostAiFields } from '@platform/components/features/content-editor/post-ai-assist-provider/use-post-ai-fields';
import { Button } from '@platform/components/shared/button';
import { TextLink } from '@platform/components/shared/text-link';
import {
  AI_SUGGEST_PLACEMENT,
  AI_USED_UP_TEST_ID,
} from '@platform/constants/ai-assistance';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type { TAiTextField } from '@platform/constants/post-editor';
import { allowanceResetsOn } from '@platform/utils/allowance-resets-on/allowance-resets-on';
import { SIZE } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useFormatter, useTranslations } from 'next-intl';

import { aiFieldFooterVariants } from './ai-field-footer-variants';

type TAiFieldFooterProps = {
  field: TAiTextField;
  ai: TPostAiFields;
  usedUpId: string;
  plansHref: TMaybeUndefined<string>;
};

export const AiFieldFooter = ({
  field,
  ai,
  usedUpId,
  plansHref,
}: TAiFieldFooterProps) => {
  const t = useTranslations('postEditor.aiAssist');
  const format = useFormatter();
  const isMarked = ai.isMarked(field) && !ai.isWriting(field);
  const canSuggest = ai.canSuggest(field);
  const { row, status, failed, usedUp } = aiFieldFooterVariants({
    isPhoneOnly: !isMarked,
  });

  return (
    <>
      {canSuggest && (
        <div className={row()}>
          {isMarked && (
            <>
              <Button size={SIZE.XS} onClick={() => ai.keep(field)}>
                {t('keep')}
              </Button>
              <Button
                size={SIZE.XS}
                variant={BUTTON_VARIANT.GHOST}
                onClick={() => ai.clear(field)}
              >
                {t('clear')}
              </Button>
            </>
          )}
          <AiSuggestButton
            field={field}
            placement={AI_SUGGEST_PLACEMENT.ROW}
            ai={ai}
            usedUpId={usedUpId}
          />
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
          id={usedUpId}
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

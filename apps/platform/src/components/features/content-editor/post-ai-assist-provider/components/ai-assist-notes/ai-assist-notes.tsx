'use client';

import { usePostAiAssist } from '@platform/components/features/content-editor/post-ai-assist-provider/post-ai-assist-context';
import { TextLink } from '@platform/components/shared/text-link';
import { AI_USED_UP_TEST_ID } from '@platform/constants/ai-assistance';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { allowanceResetsOn } from '@platform/utils/allowance-resets-on/allowance-resets-on';
import type { TAiAssistField } from '@shinefold/config/constants';
import { useFormatter, useTranslations } from 'next-intl';

import { aiAssistNotesVariants } from './ai-assist-notes-variants';

type TAiAssistNotesProps = {
  field: TAiAssistField;
  isWriting: boolean;
  hasFailed: boolean;
  canSuggest: boolean;
  usedUpId: string;
  outcome?: string;
};

export const AiAssistNotes = ({
  field,
  isWriting,
  hasFailed,
  canSuggest,
  usedUpId,
  outcome = '',
}: TAiAssistNotesProps) => {
  const t = useTranslations('postEditor.aiAssist');
  const format = useFormatter();
  const { ai, plansHref } = usePostAiAssist();
  const { status, failed, usedUp } = aiAssistNotesVariants();

  return (
    <>
      <span role={ARIA_ROLE.STATUS} className={status()}>
        {isWriting ? t('writingStatus', { field }) : outcome}
      </span>
      {hasFailed && (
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

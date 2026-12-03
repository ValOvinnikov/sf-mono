'use client';

import { Button } from '@platform/components/shared/button';
import { Text } from '@platform/components/shared/text';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import {
  CONTENT_DRAFT_SAVE_STATE,
  type TContentDraftSaveState,
} from '@platform/constants/content-draft-save';
import { CONTENT_SAVE_STATUS_TEST_ID } from '@platform/constants/content-editor';
import { HOUR_MINUTE } from '@platform/utils/date-format-options/date-format-options';
import { SIZE } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useFormatter, useTranslations } from 'next-intl';

import { saveStatusVariants } from './save-status-variants';

const readerTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

export type TSaveStatusProps = {
  state: TContentDraftSaveState;
  savedAt: TMaybeUndefined<Date>;
  isDraft: boolean;
  onRetry: () => void;
};

export const SaveStatus = ({
  state,
  savedAt,
  isDraft,
  onRetry,
}: TSaveStatusProps) => {
  const t = useTranslations('contentEditor.saveStatus');
  const format = useFormatter();
  const isFailed = state === CONTENT_DRAFT_SAVE_STATE.FAILED;
  const { root, message } = saveStatusVariants({ isFailed });
  const isSaved = state === CONTENT_DRAFT_SAVE_STATE.SAVED;

  return (
    <span className={root()}>
      <span
        role={ARIA_ROLE.STATUS}
        aria-live="polite"
        data-testid={CONTENT_SAVE_STATUS_TEST_ID}
      >
        {(!isSaved || savedAt) && (
          <Text variant="meta" as="span" className={message()}>
            {savedAt && isSaved
              ? t(isDraft ? state : 'savedChanges', {
                  time: format.dateTime(savedAt, {
                    ...HOUR_MINUTE,
                    timeZone: readerTimeZone(),
                  }),
                })
              : t(state)}
          </Text>
        )}
      </span>
      {isFailed && (
        <Button size={SIZE.XS} onClick={onRetry}>
          {t('retry')}
        </Button>
      )}
    </span>
  );
};

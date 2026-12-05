'use client';

import { Button } from '@platform/components/shared/button';
import { Text } from '@platform/components/shared/text';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import {
  CONTENT_DRAFT_SAVE_STATE,
  type TContentDraftSaveState,
} from '@platform/constants/content-draft-save';
import { CONTENT_SAVE_STATUS_TEST_ID } from '@platform/constants/content-editor';
import {
  HOUR_MINUTE,
  HOUR_MINUTE_UTC,
} from '@platform/utils/date-format-options/date-format-options';
import { SIZE } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useFormatter, useTranslations } from 'next-intl';

import { saveStatusVariants } from './save-status-variants';

const readerTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

// A two-digit hour, so the reserved width fits any saved time.
const WIDEST_SAVED_TIME = new Date('2000-01-01T12:59:00Z');

const SIZED_STATES = [
  CONTENT_DRAFT_SAVE_STATE.UNSAVED,
  CONTENT_DRAFT_SAVE_STATE.SAVING,
  CONTENT_DRAFT_SAVE_STATE.SAVED,
] as const;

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
  const { root, stack, sizer, sizerText, live, message } = saveStatusVariants({
    isFailed,
  });
  const isSaved = state === CONTENT_DRAFT_SAVE_STATE.SAVED;
  const savedKey = isDraft ? CONTENT_DRAFT_SAVE_STATE.SAVED : 'savedChanges';
  const widestTime = format.dateTime(WIDEST_SAVED_TIME, HOUR_MINUTE_UTC);

  return (
    <span className={root()}>
      <span className={stack()}>
        {SIZED_STATES.map((sized) => (
          <Text key={sized} variant="meta" as="span" className={sizer()}>
            <span
              data-text={
                sized === CONTENT_DRAFT_SAVE_STATE.SAVED
                  ? t(savedKey, { time: widestTime })
                  : t(sized)
              }
              className={sizerText()}
            />
          </Text>
        ))}
        <span
          role={ARIA_ROLE.STATUS}
          aria-live="polite"
          data-testid={CONTENT_SAVE_STATUS_TEST_ID}
          className={live()}
        >
          {(!isSaved || savedAt) && (
            <Text variant="meta" as="span" className={message()}>
              {savedAt && isSaved
                ? t(savedKey, {
                    time: format.dateTime(savedAt, {
                      ...HOUR_MINUTE,
                      timeZone: readerTimeZone(),
                    }),
                  })
                : t(state)}
            </Text>
          )}
        </span>
      </span>
      {isFailed && (
        <Button size={SIZE.XS} onClick={onRetry}>
          {t('retry')}
        </Button>
      )}
    </span>
  );
};

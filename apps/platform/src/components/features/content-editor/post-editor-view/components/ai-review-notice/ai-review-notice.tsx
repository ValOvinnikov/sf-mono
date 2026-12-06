'use client';

import { usePostAiAssist } from '@platform/components/features/content-editor/post-ai-assist-provider';
import { Button } from '@platform/components/shared/button';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { AI_PUBLISH_FILL_FIELDS } from '@platform/constants/post-editor';
import { SIZE } from '@shinefold/config';
import { hasLength } from '@shinefold/utils/primitives';
import { useFormatter, useTranslations } from 'next-intl';

import { aiReviewNoticeVariants } from './ai-review-notice-variants';
import { useAiReview } from './use-ai-review';

export const AiReviewNotice = () => {
  const t = useTranslations('postEditor.aiPublish');
  const format = useFormatter();
  const { ai, publishReport } = usePostAiAssist();
  const { filled = [], unfilled = [] } = publishReport.shown ?? {};
  const toReview = AI_PUBLISH_FILL_FIELDS.filter(
    (field) => filled.includes(field) && ai.isMarked(field),
  );
  const review = useAiReview(toReview);
  const isReviewable = hasLength(toReview);
  const { root, lead, action } = aiReviewNoticeVariants();

  if (!isReviewable && !hasLength(unfilled)) return null;

  const unfilledLine =
    hasLength(unfilled) &&
    t('unfilled', {
      count: unfilled.length,
      fields: format.list(unfilled.map((field) => t('fieldName', { field }))),
    });

  return (
    <div role={ARIA_ROLE.STATUS} className={root()}>
      <span>
        {isReviewable && (
          <>
            <strong className={lead()}>
              {t('filled', { count: filled.length })}
            </strong>{' '}
            {t('filledDetail', { count: filled.length })}{' '}
          </>
        )}
        {unfilledLine}
      </span>
      {isReviewable && (
        <>
          <Button
            size={SIZE.XS}
            hasPendingRoom={false}
            className={action()}
            onClick={review.start}
          >
            {t('review')}
          </Button>
          <Button
            size={SIZE.XS}
            variant={BUTTON_VARIANT.GHOST}
            hasPendingRoom={false}
            className={action()}
            onClick={() => {
              ai.keepAll(toReview);
              publishReport.dismiss();
            }}
          >
            {t('keepAll')}
          </Button>
        </>
      )}
    </div>
  );
};

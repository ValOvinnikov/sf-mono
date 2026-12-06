'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { usePostAiAssist } from '@platform/components/features/content-editor/post-ai-assist-provider';
import { Button } from '@platform/components/shared/button';
import { AI_REVIEW_NOTICE_TEST_ID } from '@platform/constants/ai-assistance';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { BUTTON_VARIANT } from '@platform/constants/button';
import {
  AI_PUBLISH_FILL_FIELDS,
  AI_SUGGEST_FIELD_PATH,
} from '@platform/constants/post-editor';
import { SIZE } from '@shinefold/config';
import { hasLength } from '@shinefold/utils/primitives';
import { useFormatter, useTranslations } from 'next-intl';

import { aiReviewNoticeVariants } from './ai-review-notice-variants';
import { useAiReview } from './use-ai-review';

export const AiReviewNotice = () => {
  const t = useTranslations('postEditor.aiPublish');
  const format = useFormatter();
  const { ai, publishReport } = usePostAiAssist();
  const { revealField } = useContentDocumentForm();
  const { filled = [], unfilled = [] } = publishReport.shown ?? {};
  const toReview = AI_PUBLISH_FILL_FIELDS.filter(
    (field) => filled.includes(field) && ai.isMarked(field),
  );
  const review = useAiReview(toReview);
  const isReviewable = hasLength(toReview);
  const { root, lead, action, announcement } = aiReviewNoticeVariants();

  const filledLead = t('filled', { count: filled.length });
  const filledDetail = t('filledDetail', { count: filled.length });
  const unfilledLine = hasLength(unfilled)
    ? t('unfilled', {
        count: unfilled.length,
        fields: format.list(unfilled.map((field) => t('fieldName', { field }))),
      })
    : '';
  const reviewedLine = hasLength(filled) && t('reviewed');
  const announced = isReviewable
    ? [filledLead, filledDetail, unfilledLine].join(' ')
    : reviewedLine || unfilledLine;

  const keepAll = () => {
    const [first] = toReview;
    ai.keepAll();
    if (first) revealField(AI_SUGGEST_FIELD_PATH[first]);
  };

  return (
    <>
      <span role={ARIA_ROLE.STATUS} className={announcement()}>
        {announced}
      </span>
      {(isReviewable || unfilledLine) && (
        <div data-testid={AI_REVIEW_NOTICE_TEST_ID} className={root()}>
          <span>
            {isReviewable && (
              <>
                <strong className={lead()}>{filledLead}</strong>{' '}
                {filledDetail}{' '}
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
                onClick={keepAll}
              >
                {t('keepAll')}
              </Button>
            </>
          )}
        </div>
      )}
    </>
  );
};

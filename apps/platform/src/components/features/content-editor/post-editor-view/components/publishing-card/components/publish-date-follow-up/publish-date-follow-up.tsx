'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { usePublishDate } from '@platform/components/features/content-editor/publish-date';
import { Button } from '@platform/components/shared/button';
import { Text } from '@platform/components/shared/text';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { POST_FIELD } from '@platform/constants/post-editor';
import { SIZE } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';

import { publishDateFollowUpVariants } from './publish-date-follow-up-variants';

export const PublishDateFollowUp = () => {
  const t = useTranslations('postEditor.publishDate');
  const { status, publishedAt, readOnlyNoticeId, setFieldValue, revealField } =
    useContentDocumentForm();
  const { isAhead, isAheadOfNow, formatDate } = usePublishDate();
  const goesLiveAt =
    status === CONTENT_DOCUMENT_STATUS.CHANGED &&
    publishedAt &&
    isAheadOfNow(publishedAt)
      ? publishedAt
      : undefined;
  const canPublishNow = isAhead && !readOnlyNoticeId;

  if (!goesLiveAt && !canPublishNow) return null;

  return (
    <div className={publishDateFollowUpVariants()}>
      {goesLiveAt && (
        <Text variant="meta">
          {t('goesLive', { date: formatDate(goesLiveAt) })}
        </Text>
      )}
      {canPublishNow && (
        <Button
          variant={BUTTON_VARIANT.GHOST}
          size={SIZE.XS}
          onClick={() => {
            setFieldValue(
              [{ name: POST_FIELD.PUBLISHED_AT }],
              new Date().toISOString(),
            );
            revealField([POST_FIELD.PUBLISHED_AT]);
          }}
        >
          {t('publishNow')}
        </Button>
      )}
    </div>
  );
};

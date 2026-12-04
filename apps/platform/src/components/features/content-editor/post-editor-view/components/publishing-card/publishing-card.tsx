import { ContentDocumentCard } from '@platform/components/features/content-editor/content-document-form';
import { usePublishDate } from '@platform/components/features/content-editor/publish-date';
import {
  POST_FIELD,
  POST_PUBLISHING_FIELDS,
} from '@platform/constants/post-editor';
import { useTranslations } from 'next-intl';

import { PublishDateFollowUp } from './components/publish-date-follow-up/publish-date-follow-up';

export const PublishingCard = () => {
  const t = useTranslations('postEditor');
  const { date, isAhead } = usePublishDate();
  const note = date
    ? isAhead && t('publishDate.ahead')
    : t('publishDate.empty');

  return (
    <ContentDocumentCard
      title={t('publishing')}
      fieldNames={POST_PUBLISHING_FIELDS}
      notes={note ? { [POST_FIELD.PUBLISHED_AT]: note } : undefined}
      afterField={{ [POST_FIELD.PUBLISHED_AT]: <PublishDateFollowUp /> }}
    />
  );
};

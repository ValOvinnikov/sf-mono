import { ContentDocumentCard } from '@platform/components/features/content-editor/content-document-card';
import { POST_PUBLISHING_FIELDS } from '@platform/constants/post-editor';
import { useTranslations } from 'next-intl';

export const PublishingCard = () => {
  const t = useTranslations('postEditor');

  return (
    <ContentDocumentCard
      title={t('publishing')}
      fieldNames={POST_PUBLISHING_FIELDS}
    />
  );
};

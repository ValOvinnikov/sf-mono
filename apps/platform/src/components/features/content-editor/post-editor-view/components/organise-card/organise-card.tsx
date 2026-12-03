import { ContentDocumentCard } from '@platform/components/features/content-editor/content-document-card';
import { POST_ORGANISE_FIELDS } from '@platform/constants/post-editor';
import { useTranslations } from 'next-intl';

export const OrganiseCard = () => {
  const t = useTranslations('postEditor');

  return (
    <ContentDocumentCard
      title={t('organise')}
      fieldNames={POST_ORGANISE_FIELDS}
    />
  );
};

import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import { useTranslations } from 'next-intl';

export const useUntitledContentTitle = () => {
  const t = useTranslations('contentEditor');
  const tModel = useTranslations('contentModel');

  return (typeName: string) =>
    t('untitled', { type: tModel(contentModelCopy.typeTitle(typeName)) });
};

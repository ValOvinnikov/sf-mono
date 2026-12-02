import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import { useTranslations } from 'next-intl';

export const useUntitledContentTitle = () => {
  const tEditor = useTranslations('contentEditor');
  const tModel = useTranslations('contentModel');

  return (typeName: string) => untitledContentTitle(tEditor, tModel, typeName);
};

import { Text } from '@platform/components/shared/text';
import { useTranslations } from 'next-intl';

import { mediaGridEmptyVariants } from './media-grid-empty-variants';

export type TMediaGridEmptyProps = {
  search: string;
};

export const MediaGridEmpty = ({ search }: TMediaGridEmptyProps) => {
  const t = useTranslations('contentEditor.media');
  const { root, title } = mediaGridEmptyVariants();

  return (
    <div className={root()}>
      {search ? (
        <Text variant="supporting">{t('noMatches', { search })}</Text>
      ) : (
        <>
          <Text className={title()}>{t('emptyTitle')}</Text>
          <Text variant="supporting">{t('emptyDescription')}</Text>
        </>
      )}
    </div>
  );
};

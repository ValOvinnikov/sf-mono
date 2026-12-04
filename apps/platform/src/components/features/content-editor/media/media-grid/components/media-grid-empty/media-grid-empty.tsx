import { Text } from '@platform/components/shared/text';
import { MEDIA_USAGE, type TMediaUsage } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';

import { mediaGridEmptyVariants } from './media-grid-empty-variants';

export type TMediaGridEmptyProps = {
  search: string;
  usage: TMediaUsage;
};

export const MediaGridEmpty = ({ search, usage }: TMediaGridEmptyProps) => {
  const t = useTranslations('contentEditor.media');
  const { root, title } = mediaGridEmptyVariants();
  const filteredNote = search
    ? t('noMatches', { search })
    : usage === MEDIA_USAGE.UNUSED && t('allInUse');

  return (
    <div className={root()}>
      {filteredNote ? (
        <Text variant="supporting">{filteredNote}</Text>
      ) : (
        <>
          <Text className={title()}>{t('emptyTitle')}</Text>
          <Text variant="supporting">{t('emptyDescription')}</Text>
        </>
      )}
    </div>
  );
};

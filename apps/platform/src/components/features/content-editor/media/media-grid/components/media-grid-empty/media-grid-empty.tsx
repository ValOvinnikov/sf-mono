import { Text } from '@platform/components/shared/text';
import { MEDIA_USAGE, type TMediaUsage } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';

import { mediaGridEmptyVariants } from './media-grid-empty-variants';

export type TMediaGridEmptyProps = {
  search: string;
  usage: TMediaUsage;
  isLibraryEmpty: boolean;
};

export const MediaGridEmpty = ({
  search,
  usage,
  isLibraryEmpty,
}: TMediaGridEmptyProps) => {
  const t = useTranslations('contentEditor.media');
  const { root, title } = mediaGridEmptyVariants();
  const usageNote =
    usage === MEDIA_USAGE.UNUSED ? t('allInUse') : t('noneInUse');
  const filteredNote = search
    ? t('noMatches', { search })
    : !isLibraryEmpty && usageNote;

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

import { TextLink } from '@platform/components/shared/text-link';
import type { TContentTrashLink } from '@platform/server/content-editor/load-content-trash';
import { ICONS } from '@shinefold/config';
import type { IWithChildren } from '@shinefold/config/react';
import { useTranslations } from 'next-intl';

import { contentListFooterEndVariants } from './content-list-footer-end-variants';

type TContentListFooterEndProps = Partial<IWithChildren> & {
  trash: TContentTrashLink;
};

export const ContentListFooterEnd = ({
  trash,
  children,
}: TContentListFooterEndProps) => {
  const t = useTranslations('contentList');

  return (
    <div className={contentListFooterEndVariants()}>
      <TextLink href={trash.href} icon={ICONS.TRASH} hasPhoneTapArea={true}>
        {t('trashLink', { count: trash.count })}
      </TextLink>
      {children}
    </div>
  );
};

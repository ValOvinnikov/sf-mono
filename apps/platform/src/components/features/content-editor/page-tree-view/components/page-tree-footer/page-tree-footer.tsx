import { TextLink } from '@platform/components/shared/text-link';
import type { TContentTrashLink } from '@platform/server/content-editor/load-content-trash';
import { ICONS } from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { pageTreeFooterVariants } from './page-tree-footer-variants';

export type TPageTreeFooterProps = {
  pageCount: number;
  trash: TContentTrashLink;
};

export const PageTreeFooter = ({ pageCount, trash }: TPageTreeFooterProps) => {
  const tGuide = useTranslations('guide');
  const tList = useTranslations('contentList');

  return (
    <div className={pageTreeFooterVariants()}>
      <span>{tGuide('pageCount', { count: pageCount })}</span>
      <TextLink href={trash.href} icon={ICONS.TRASH} hasPhoneTapArea={true}>
        {tList('trashLink', { count: trash.count })}
      </TextLink>
    </div>
  );
};

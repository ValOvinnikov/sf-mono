'use client';

import { ContentListFooterEnd } from '@platform/components/features/content-editor/content-list-footer-end';
import { Button } from '@platform/components/shared/button';
import {
  Pagination,
  type TPaginationProps,
  type TPaginationTarget,
} from '@platform/components/shared/pagination';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { PAGE_TREE_FOOTER_TEST_ID } from '@platform/constants/page-tree';
import type { TContentTrashLink } from '@platform/server/content-editor/load-content-trash';
import { SIZE } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

import { pageTreeFooterVariants } from './page-tree-footer-variants';

type TPageTreeFooterPaging = Pick<TPaginationProps, 'page' | 'totalPages'> &
  Extract<TPaginationTarget, { pageHref?: never }>;

export type TPageTreeFooterProps = {
  summary: string;
  trash: TContentTrashLink;
  paging: TPageTreeFooterPaging;
  onClear: TMaybeUndefined<() => void>;
};

export const PageTreeFooter = ({
  summary,
  trash,
  paging,
  onClear,
}: TPageTreeFooterProps) => {
  const t = useTranslations('pageTree');

  return (
    <div
      data-testid={PAGE_TREE_FOOTER_TEST_ID}
      className={pageTreeFooterVariants()}
    >
      <span>{summary}</span>
      {onClear && (
        <Button size={SIZE.SM} variant={BUTTON_VARIANT.GHOST} onClick={onClear}>
          {t('clear')}
        </Button>
      )}
      <ContentListFooterEnd trash={trash}>
        <Pagination {...paging} hasStatus={false} />
      </ContentListFooterEnd>
    </div>
  );
};

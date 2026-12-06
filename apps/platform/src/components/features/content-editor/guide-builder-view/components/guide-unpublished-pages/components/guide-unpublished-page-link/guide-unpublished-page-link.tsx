'use client';

import { TextLink } from '@platform/components/shared/text-link';
import { useContentLanguageHref } from '@platform/context/content-language-provider';
import type { TUnpublishedGuidePage } from '@platform/server/content/publish-guide-result';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';
import { useTranslations } from 'next-intl';

export type TGuideUnpublishedPageLinkProps = {
  page: TPageTreeRow;
  held: TUnpublishedGuidePage;
};

export const GuideUnpublishedPageLink = ({
  page,
  held: { count },
}: TGuideUnpublishedPageLinkProps) => {
  const t = useTranslations('guide');
  const title = usePageTreeTitle()(page);
  const href = useContentLanguageHref(page.href);

  return (
    <li>
      <TextLink href={href}>{t('unpublishedPage', { title, count })}</TextLink>
    </li>
  );
};

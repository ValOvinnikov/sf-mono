'use client';

import { TextLink } from '@platform/components/shared/text-link';
import { GUIDE_PUBLISH_HOLD } from '@platform/constants/guide';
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
  held: { hold, count },
}: TGuideUnpublishedPageLinkProps) => {
  const t = useTranslations('guide');
  const title = usePageTreeTitle()(page);
  const href = useContentLanguageHref(page.href);
  const label =
    hold === GUIDE_PUBLISH_HOLD.SHARED_CHANGES
      ? t('unpublishedShared', { title, count })
      : t('unpublishedPage', { title, count });

  return (
    <li>
      <TextLink href={href}>{label}</TextLink>
    </li>
  );
};

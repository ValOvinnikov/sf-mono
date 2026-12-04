'use client';

import { useGuidePublishState } from '@platform/components/features/content-editor/guide-builder-view/guide-publish-context';
import { Alert } from '@platform/components/shared/alert';
import { TextLink } from '@platform/components/shared/text-link';
import { useContentLanguageHref } from '@platform/context/content-language-provider';
import { guidePages } from '@platform/utils/guide/guide';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';
import { ALERT_TYPE } from '@shinefold/config/constants';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { indexBy } from 'remeda';

type TUnpublishedPageLinkProps = {
  page: TPageTreeRow;
  problemCount: number;
};

const UnpublishedPageLink = ({
  page,
  problemCount,
}: TUnpublishedPageLinkProps) => {
  const t = useTranslations('guide');
  const title = usePageTreeTitle()(page);
  const href = useContentLanguageHref(page.href);

  return (
    <li>
      <TextLink href={href}>
        {t('unpublishedPage', { title, count: problemCount })}
      </TextLink>
    </li>
  );
};

export type TGuideUnpublishedPagesProps = {
  guide: TPageTreeRow;
};

export const GuideUnpublishedPages = ({
  guide,
}: TGuideUnpublishedPagesProps) => {
  const t = useTranslations('guide');
  const { unpublished } = useGuidePublishState();
  const rowById = indexBy([guide, ...guidePages(guide)], ({ id }) => id);
  const listed = unpublished.flatMap(({ id, problemCount }) => {
    const page = rowById[id];
    return page ? [{ page, problemCount }] : [];
  });

  if (!hasArrayGotItems(listed)) {
    return null;
  }

  return (
    <Alert
      type={ALERT_TYPE.WARNING}
      title={t('unpublishedTitle', { count: listed.length })}
      description={
        <ul>
          {listed.map(({ page, problemCount }) => (
            <UnpublishedPageLink
              key={page.id}
              page={page}
              problemCount={problemCount}
            />
          ))}
        </ul>
      }
    />
  );
};

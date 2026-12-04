'use client';

import { useGuidePublishContext } from '@platform/components/features/content-editor/guide-builder-view/guide-publish-context';
import { Alert } from '@platform/components/shared/alert';
import { guidePages } from '@platform/utils/guide/guide';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { ALERT_TYPE } from '@shinefold/config/constants';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { indexBy } from 'remeda';

import { GuideUnpublishedPageLink } from './components/guide-unpublished-page-link/guide-unpublished-page-link';

export type TGuideUnpublishedPagesProps = {
  guide: TPageTreeRow;
};

export const GuideUnpublishedPages = ({
  guide,
}: TGuideUnpublishedPagesProps) => {
  const t = useTranslations('guide');
  const { unpublished } = useGuidePublishContext();
  const rowById = indexBy([guide, ...guidePages(guide)], ({ id }) => id);
  const listed = unpublished.flatMap((held) => {
    const page = rowById[held.id];
    return page ? [{ page, held }] : [];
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
          {listed.map(({ page, held }) => (
            <GuideUnpublishedPageLink key={page.id} page={page} held={held} />
          ))}
        </ul>
      }
    />
  );
};

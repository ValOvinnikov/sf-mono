'use client';

import { ContentStatusBadge } from '@platform/components/features/content-editor/content-status-badge';
import { GuidePublishButton } from '@platform/components/features/content-editor/guide-builder-view/components/guide-publish-button/guide-publish-button';
import { GuideUnpublishedPages } from '@platform/components/features/content-editor/guide-builder-view/components/guide-unpublished-pages/guide-unpublished-pages';
import { useGuidePublish } from '@platform/components/features/content-editor/guide-builder-view/use-guide-publish';
import { KeptLanguageNotice } from '@platform/components/features/content-editor/kept-language-notice';
import { LanguageSwitcher } from '@platform/components/features/content-editor/language-switcher';
import { PageHeader } from '@platform/components/shared/page-header';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import { guideStatus } from '@platform/utils/guide/guide';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';
import { useTranslations } from 'next-intl';

import { guideHeaderVariants } from './guide-header-variants';

export type TGuideHeaderProps = {
  tenantId: string;
  guide: TPageTreeRow;
  isReadOnly: boolean;
};

export const GuideHeader = ({
  tenantId,
  guide,
  isReadOnly,
}: TGuideHeaderProps) => {
  const t = useTranslations('guide');
  const tTree = useTranslations('pageTree');
  const title = usePageTreeTitle()(guide);
  const { changeCount, isPending, publish } = useGuidePublish(tenantId, guide);
  const { address } = guideHeaderVariants();

  return (
    <>
      <PageHeader
        title={title}
        badges={
          <>
            <StatusBadge tone={BADGE_TONE.NEUTRAL} hasDot={false}>
              {tTree('guide')}
            </StatusBadge>
            <ContentStatusBadge status={guideStatus(guide)} />
          </>
        }
        description={
          <>
            {t('description')}{' '}
            {guide.address && (
              <span className={address()}>{guide.address}</span>
            )}
          </>
        }
        actions={
          <>
            <LanguageSwitcher />
            {!isReadOnly && (
              <GuidePublishButton
                changeCount={changeCount}
                isPending={isPending}
                onPublish={publish}
              />
            )}
          </>
        }
      />
      <KeptLanguageNotice />
      <GuideUnpublishedPages guide={guide} />
    </>
  );
};

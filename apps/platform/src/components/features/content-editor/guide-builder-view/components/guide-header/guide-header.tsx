'use client';

import { ContentStatusBadge } from '@platform/components/features/content-editor/content-status-badge';
import { GuidePublishButton } from '@platform/components/features/content-editor/guide-builder-view/components/guide-publish-button/guide-publish-button';
import { GuideUnpublishedPages } from '@platform/components/features/content-editor/guide-builder-view/components/guide-unpublished-pages/guide-unpublished-pages';
import { guideChangeCount } from '@platform/components/features/content-editor/guide-builder-view/guide-change-count';
import type { TGuidePageDraft } from '@platform/components/features/content-editor/guide-builder-view/use-guide-page-draft';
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
  draft: TGuidePageDraft;
  isReadOnly: boolean;
};

export const GuideHeader = ({
  tenantId,
  guide,
  draft,
  isReadOnly,
}: TGuideHeaderProps) => {
  const t = useTranslations('guide');
  const tTree = useTranslations('pageTree');
  const title = usePageTreeTitle()(guide);
  const { isPending, publish } = useGuidePublish({
    tenantId,
    guideId: guide.id,
    flush: draft.draftSave.flush,
  });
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
                changeCount={guideChangeCount(guide, draft)}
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

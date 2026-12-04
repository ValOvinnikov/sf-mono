'use client';

import { ContentStatusBadge } from '@platform/components/features/content-editor/content-status-badge';
import { KeptLanguageNotice } from '@platform/components/features/content-editor/kept-language-notice';
import { LanguageSwitcher } from '@platform/components/features/content-editor/language-switcher';
import { PageHeader } from '@platform/components/shared/page-header';
import { PageStack } from '@platform/components/shared/page-stack';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import { guideStatus } from '@platform/utils/guide/guide';
import type {
  TPageTreeRow,
  TPageTreeTarget,
} from '@platform/utils/page-tree/page-tree';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';
import type { TColorMode } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

import { GuidePagePreview } from './components/guide-page-preview/guide-page-preview';
import { GuideSidebar } from './components/guide-sidebar/guide-sidebar';
import { guideBuilderViewVariants } from './guide-builder-view-variants';
import { useGuideChoice } from './use-guide-choice';

export type TGuideBuilderViewProps = {
  target: TPageTreeTarget;
  guide: TPageTreeRow;
  chosenPageId: TMaybeUndefined<string>;
  siteColorMode: TColorMode;
};

export const GuideBuilderView = ({
  target,
  guide,
  chosenPageId,
  siteColorMode,
}: TGuideBuilderViewProps) => {
  const t = useTranslations('guide');
  const tTree = useTranslations('pageTree');
  const title = usePageTreeTitle()(guide);
  const { chosen, choose } = useGuideChoice(guide, chosenPageId);
  const { address, columns } = guideBuilderViewVariants();

  return (
    <PageStack>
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
        actions={<LanguageSwitcher />}
      />
      <KeptLanguageNotice />
      <div className={columns()}>
        <GuideSidebar
          guide={guide}
          target={target}
          choice={{ chosenId: chosen.id, onChoose: choose }}
        />
        <GuidePagePreview
          tenantId={target.tenantId}
          page={chosen}
          siteColorMode={siteColorMode}
        />
      </div>
    </PageStack>
  );
};

'use client';

import { ContentStatusBadge } from '@platform/components/features/content-editor/content-status-badge';
import { KeptLanguageNotice } from '@platform/components/features/content-editor/kept-language-notice';
import { LanguageSwitcher } from '@platform/components/features/content-editor/language-switcher';
import { PageHeader } from '@platform/components/shared/page-header';
import { PageStack } from '@platform/components/shared/page-stack';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import { useRouter } from '@platform/i18n/navigation';
import type { TGuidePage } from '@platform/server/content-editor/load-guide-page';
import { guideStatus } from '@platform/utils/guide/guide';
import type {
  TPageTreeRow,
  TPageTreeTarget,
} from '@platform/utils/page-tree/page-tree';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';
import type { TColorMode } from '@shinefold/config';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { SECTION_NAVIGATION_TITLE_FIELD } from '@shinefold/config/content-model/fields';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';

import { GuideChosenPageColumn } from './components/guide-chosen-page-column/guide-chosen-page-column';
import { GuideDraftConflict } from './components/guide-draft-conflict/guide-draft-conflict';
import { GuidePreviewStack } from './components/guide-preview-stack/guide-preview-stack';
import { GuideReadersCard } from './components/guide-readers-card/guide-readers-card';
import { GuideSidebar } from './components/guide-sidebar/guide-sidebar';
import { GuideSidebarTitle } from './components/guide-sidebar-title/guide-sidebar-title';
import { guideBuilderViewVariants } from './guide-builder-view-variants';
import { useGuideChoice } from './use-guide-choice';
import { useGuidePageDraft } from './use-guide-page-draft';
import { useGuideSwitches } from './use-guide-switches';

type TGuideLanguages = {
  defaultLanguage: TLocaleIsoCode;
  shown: TMaybeUndefined<TLocaleIsoCode>;
};

export type TGuideBuilderViewProps = {
  target: TPageTreeTarget;
  guide: TPageTreeRow;
  top: TGuidePage;
  chosenPageId: TMaybeUndefined<string>;
  siteColorMode: TColorMode;
  languages: TGuideLanguages;
};

export const GuideBuilderView = ({
  target,
  guide,
  top: { loaded, defaultLanguagePage },
  chosenPageId,
  siteColorMode,
  languages: { defaultLanguage, shown },
}: TGuideBuilderViewProps) => {
  const { tenantId, isArchived: isReadOnly } = target;
  const t = useTranslations('guide');
  const tTree = useTranslations('pageTree');
  const title = usePageTreeTitle()(guide);
  const router = useRouter();
  const [isReloading, startReloading] = useTransition();
  const { chosen, choose } = useGuideChoice(guide, chosenPageId);
  const draft = useGuidePageDraft(tenantId, loaded, !isReadOnly);
  const topPage = { draft, defaultLanguagePage };
  const switches = useGuideSwitches({
    tenantId,
    defaultLanguage,
    isMatchingTranslations: shown === defaultLanguage,
    isReadOnly,
  });
  const sidebarTitle = draft.document[SECTION_NAVIGATION_TITLE_FIELD];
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
          titleField={
            <GuideSidebarTitle
              value={isString(sidebarTitle) ? sidebarTitle : ''}
              onChange={(value) =>
                draft.setField(SECTION_NAVIGATION_TITLE_FIELD, value)
              }
              language={shown}
              isReadOnly={isReadOnly}
            />
          }
        />
        {chosen.id === guide.id ? (
          <GuidePreviewStack
            tenantId={tenantId}
            chosen={chosen}
            siteColorMode={siteColorMode}
            savedAt={draft.draftSave.savedAt}
          >
            <GuideReadersCard
              switches={switches}
              top={topPage}
              chosen={chosen}
              chosenPage={topPage}
            />
          </GuidePreviewStack>
        ) : (
          <GuideChosenPageColumn
            key={chosen.id}
            switches={switches}
            top={topPage}
            chosen={chosen}
            siteColorMode={siteColorMode}
          />
        )}
      </div>
      <GuideDraftConflict
        draft={draft}
        isLoading={isReloading}
        onLoadTheirs={() => startReloading(() => router.refresh())}
      />
    </PageStack>
  );
};

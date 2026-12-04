'use client';

import { PageStack } from '@platform/components/shared/page-stack';
import { useRouter } from '@platform/i18n/navigation';
import type { TGuidePage } from '@platform/server/content-editor/load-guide-page';
import type {
  TPageTreeRow,
  TPageTreeTarget,
} from '@platform/utils/page-tree/page-tree';
import type { TColorMode } from '@shinefold/config';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { SECTION_NAVIGATION_TITLE_FIELD } from '@shinefold/config/content-model/fields';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';
import { useTransition } from 'react';

import { GuideChosenPageColumn } from './components/guide-chosen-page-column/guide-chosen-page-column';
import { GuideDraftConflict } from './components/guide-draft-conflict/guide-draft-conflict';
import { GuideHeader } from './components/guide-header/guide-header';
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
  const { columns } = guideBuilderViewVariants();

  return (
    <PageStack>
      <GuideHeader
        tenantId={tenantId}
        guide={guide}
        draft={draft}
        isReadOnly={isReadOnly}
      />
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

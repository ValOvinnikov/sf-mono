'use client';

import { Button } from '@platform/components/shared/button';
import { Card } from '@platform/components/shared/card';
import { Dialog } from '@platform/components/shared/dialog';
import { IconSoloButton } from '@platform/components/shared/icon-solo-button';
import { LiveRegionProvider } from '@platform/components/shared/live-region';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import { MEDIA_QUERY } from '@platform/constants/media-query';
import { GuideTreeContext } from '@platform/context/guide-tree-context';
import type {
  TPageTreeRow,
  TPageTreeTarget,
} from '@platform/utils/page-tree/page-tree';
import { useGuideTree } from '@platform/utils/use-guide-tree/use-guide-tree';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';
import { ICONS } from '@shinefold/config';
import type { IWithChildren } from '@shinefold/config/react';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import { PagesPanelContent } from './components/pages-panel-content/pages-panel-content';
import { PagesPanelPath } from './components/pages-panel-path/pages-panel-path';
import { PagesPanelContext } from './pages-panel-context';
import { pagesPanelVariants } from './pages-panel-variants';
import { usePagesPanel } from './use-pages-panel';

export type TPagesPanelProps = IWithChildren & {
  top: TPageTreeRow;
  openId: string;
  target: TPageTreeTarget;
};

export const PagesPanel = ({
  top,
  openId,
  target,
  children,
}: TPagesPanelProps) => {
  const t = useTranslations('pagesPanel');
  const tTree = useTranslations('pageTree');
  const { root: treeTop, context: treeContext } = useGuideTree(top, target);
  const { context, pageCount, shownTop, find, scroll, isHidden, setIsHidden } =
    usePagesPanel(treeTop, openId);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const panelId = useId();
  const title = usePageTreeTitle()(treeTop);
  const label = t('label', { title });
  const slots = pagesPanelVariants({ isHidden });

  const show = () => {
    if (window.matchMedia(MEDIA_QUERY.LG_UP).matches) setIsHidden(false);
    else setIsSheetOpen(true);
  };

  const content = (isInSheet: boolean) => (
    <PagesPanelContent
      top={treeTop}
      shownTop={shownTop}
      topTitle={title}
      find={find}
      scroll={isInSheet ? undefined : scroll}
    />
  );

  return (
    <GuideTreeContext value={treeContext}>
      <PagesPanelContext value={context}>
        <LiveRegionProvider>
          <div className={slots.root()}>
            {!isHidden && (
              <nav id={panelId} aria-label={label} className={slots.column()}>
                <Card className={slots.card()}>
                  <Card.Header
                    title={
                      <span className={slots.title()}>
                        {title}
                        {treeTop.isGuide && (
                          <StatusBadge tone={BADGE_TONE.NEUTRAL} hasDot={false}>
                            {tTree('guide')}
                          </StatusBadge>
                        )}
                      </span>
                    }
                    supportingText={t(
                      treeContext.canEdit ? 'summary' : 'pageCount',
                      { count: pageCount },
                    )}
                    actions={
                      <IconSoloButton
                        icon={ICONS.SIDEBAR}
                        ariaLabel={t('hide')}
                        className={slots.hideButton()}
                        disclosure={{ isExpanded: true, controls: panelId }}
                        onClick={() => setIsHidden(true)}
                      />
                    }
                  />
                  {content(false)}
                </Card>
              </nav>
            )}
            <div className={slots.main()}>
              <div className={slots.shownRow()}>
                <IconSoloButton
                  icon={ICONS.SIDEBAR}
                  ariaLabel={t('show')}
                  disclosure={{ isExpanded: false, controls: panelId }}
                  onClick={show}
                />
                <PagesPanelPath top={treeTop} openId={openId} />
              </div>
              {children}
            </div>
          </div>
          <Dialog
            isOpen={isSheetOpen}
            onOpenChange={setIsSheetOpen}
            heading={{ title: label }}
            popup={{ isPhoneSheet: true }}
            footer={
              <Button onClick={() => setIsSheetOpen(false)}>
                {t('close')}
              </Button>
            }
          >
            {content(true)}
          </Dialog>
        </LiveRegionProvider>
      </PagesPanelContext>
    </GuideTreeContext>
  );
};

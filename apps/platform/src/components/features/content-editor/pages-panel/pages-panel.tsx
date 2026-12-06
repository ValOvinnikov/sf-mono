'use client';

import { Button } from '@platform/components/shared/button';
import { Card } from '@platform/components/shared/card';
import { Dialog } from '@platform/components/shared/dialog';
import { IconSoloToggle } from '@platform/components/shared/icon-solo-toggle';
import { LiveRegionProvider } from '@platform/components/shared/live-region';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import { PAGES_PANEL_OPEN_ATTRIBUTE } from '@platform/constants/pages-panel';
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

import { PagesPanelContent } from './components/pages-panel-content/pages-panel-content';
import { PagesPanelPath } from './components/pages-panel-path/pages-panel-path';
import { pagesPanelVariants } from './pages-panel-variants';
import { usePagesPanel } from './use-pages-panel';
import { usePagesPanelToggle } from './use-pages-panel-toggle';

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
  const { isHidden, setIsHidden, pageCount, ...panel } = usePagesPanel(
    treeTop,
    openId,
  );
  const { hideRef, showRef, hide, show, isSheetOpen, setIsSheetOpen } =
    usePagesPanelToggle(isHidden, setIsHidden);
  const title = usePageTreeTitle()(treeTop);
  const label = t('label', { title });
  const slots = pagesPanelVariants({ isHidden });

  const content = (isInSheet: boolean) => (
    <PagesPanelContent
      {...panel}
      top={treeTop}
      openId={openId}
      scroll={isInSheet ? undefined : panel.scroll}
    />
  );

  return (
    <GuideTreeContext value={treeContext}>
      <LiveRegionProvider>
        <div
          className={slots.root()}
          {...(!isHidden && { [PAGES_PANEL_OPEN_ATTRIBUTE]: '' })}
        >
          {!isHidden && (
            <nav aria-label={label} className={slots.column()}>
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
                    <IconSoloToggle
                      ref={hideRef}
                      icon={ICONS.SIDEBAR}
                      ariaLabel={t('hide')}
                      pressed={{ isPressed: true, onPressedChange: hide }}
                    />
                  }
                />
                {content(false)}
              </Card>
            </nav>
          )}
          <div className={slots.main()}>
            <div className={slots.shownRow()}>
              <IconSoloToggle
                ref={showRef}
                icon={ICONS.SIDEBAR}
                ariaLabel={t('show')}
                pressed={{ isPressed: isSheetOpen, onPressedChange: show }}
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
            <Button onClick={() => setIsSheetOpen(false)}>{t('close')}</Button>
          }
        >
          {content(true)}
        </Dialog>
      </LiveRegionProvider>
    </GuideTreeContext>
  );
};

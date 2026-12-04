'use client';

import {
  ContentDocumentCard,
  useRevealOpen,
} from '@platform/components/features/content-editor/content-document-form';
import {
  NewsletterCard,
  type TPostNewsletterSetup,
} from '@platform/components/features/content-editor/post-editor-view/components/newsletter-card/newsletter-card';
import { OrganiseCard } from '@platform/components/features/content-editor/post-editor-view/components/organise-card/organise-card';
import { PublishingCard } from '@platform/components/features/content-editor/post-editor-view/components/publishing-card/publishing-card';
import { SectionsCard } from '@platform/components/features/content-editor/post-editor-view/components/sections-card/sections-card';
import { WritingCard } from '@platform/components/features/content-editor/post-editor-view/components/writing-card/writing-card';
import { useViewTabs, ViewTabs } from '@platform/components/shared/view-tabs';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import {
  POST_LAYOUT_FIELDS,
  POST_SEARCH_AND_SHARING_FIELDS,
  POST_SIDE_PANEL_FIELDS,
} from '@platform/constants/post-editor';
import {
  POST_DETAILS_VIEWS,
  VIEW_TABS_VARIANT,
} from '@platform/constants/view-tabs';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { postEditorColumnsVariants } from './post-editor-columns-variants';

const [POST_VIEW, DETAILS_VIEW] = POST_DETAILS_VIEWS;

type TPostEditorColumnsProps = {
  summaryCard: ReactNode;
  newsletter: TPostNewsletterSetup;
  templateSections: ReactNode;
};

export const PostEditorColumns = ({
  summaryCard,
  newsletter,
  templateSections,
}: TPostEditorColumnsProps) => {
  const t = useTranslations('postEditor');
  const tViewTabs = useTranslations('viewTabs');
  const { view, hasTabPanels, tabsProps, panelProps } = useViewTabs({
    views: POST_DETAILS_VIEWS,
  });
  useRevealOpen(([name]) =>
    tabsProps.onChange(
      POST_SIDE_PANEL_FIELDS.some((field) => field === name)
        ? DETAILS_VIEW
        : POST_VIEW,
    ),
  );
  const { layout, writingColumn, sidePanel } = postEditorColumnsVariants();
  const detailsRegionProps = hasTabPanels
    ? {}
    : {
        role: ARIA_ROLE.REGION,
        'aria-label': tViewTabs('detailsTab'),
        tabIndex: 0,
      };

  return (
    <>
      <ViewTabs
        {...tabsProps}
        variant={VIEW_TABS_VARIANT.UNDERLINE}
        isSticky={true}
        ariaLabel={t('tabsLabel')}
      />
      <div className={layout()} data-viewport-pinned={true}>
        <div
          {...panelProps(POST_VIEW)}
          className={writingColumn({ isActive: view === POST_VIEW })}
        >
          <WritingCard />
          <SectionsCard templateSections={templateSections} />
        </div>
        <div
          {...panelProps(DETAILS_VIEW)}
          {...detailsRegionProps}
          className={sidePanel({ isActive: view === DETAILS_VIEW })}
        >
          <PublishingCard />
          <OrganiseCard />
          {summaryCard}
          <NewsletterCard setup={newsletter} />
          <ContentDocumentCard
            title={t('searchAndSharing')}
            fieldNames={POST_SEARCH_AND_SHARING_FIELDS}
            isCollapsible={true}
          />
          <ContentDocumentCard
            title={t('layout')}
            fieldNames={POST_LAYOUT_FIELDS}
            isCollapsible={true}
          />
        </div>
      </div>
    </>
  );
};

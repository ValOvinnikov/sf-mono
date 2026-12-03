'use client';

import {
  ContentDocumentCard,
  useRevealOpen,
} from '@platform/components/features/content-editor/content-document-form';
import {
  NewsletterCard,
  type TPostNewsletterActions,
} from '@platform/components/features/content-editor/post-editor-view/components/newsletter-card/newsletter-card';
import { OrganiseCard } from '@platform/components/features/content-editor/post-editor-view/components/organise-card/organise-card';
import { PublishingCard } from '@platform/components/features/content-editor/post-editor-view/components/publishing-card/publishing-card';
import { SectionsCard } from '@platform/components/features/content-editor/post-editor-view/components/sections-card/sections-card';
import { SummaryCard } from '@platform/components/features/content-editor/post-editor-view/components/summary-card/summary-card';
import { WritingCard } from '@platform/components/features/content-editor/post-editor-view/components/writing-card/writing-card';
import { useViewTabs, ViewTabs } from '@platform/components/shared/view-tabs';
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

import { postEditorColumnsVariants } from './post-editor-columns-variants';

const [POST_VIEW, DETAILS_VIEW] = POST_DETAILS_VIEWS;

type TPostEditorColumnsProps = { newsletter: TPostNewsletterActions };

export const PostEditorColumns = ({ newsletter }: TPostEditorColumnsProps) => {
  const t = useTranslations('postEditor');
  const { view, tabsProps, panelProps } = useViewTabs({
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

  return (
    <>
      <ViewTabs
        {...tabsProps}
        variant={VIEW_TABS_VARIANT.UNDERLINE}
        isSticky={true}
        ariaLabel={t('tabsLabel')}
      />
      <div className={layout()}>
        <div
          {...panelProps(POST_VIEW)}
          className={writingColumn({ isActive: view === POST_VIEW })}
        >
          <WritingCard />
          <SectionsCard />
        </div>
        <div
          {...panelProps(DETAILS_VIEW)}
          className={sidePanel({ isActive: view === DETAILS_VIEW })}
        >
          <PublishingCard />
          <OrganiseCard />
          <SummaryCard />
          <NewsletterCard actions={newsletter} />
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

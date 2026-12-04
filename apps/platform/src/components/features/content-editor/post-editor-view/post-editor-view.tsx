'use client';

import type { TContentEditorViewProps } from '@platform/components/features/content-editor/content-editor-view';
import { DocumentProblemAlert } from '@platform/components/features/content-editor/document-problem-alert';
import { EditorDocumentProvider } from '@platform/components/features/content-editor/editor-document-provider';
import { KeptLanguageNotice } from '@platform/components/features/content-editor/kept-language-notice';
import type { TPostNewsletterSetup } from '@platform/components/features/content-editor/post-editor-view/components/newsletter-card/newsletter-card';
import { PostEditorColumns } from '@platform/components/features/content-editor/post-editor-view/components/post-editor-columns/post-editor-columns';
import { PostEditorHeader } from '@platform/components/features/content-editor/post-editor-view/components/post-editor-header/post-editor-header';
import { SummaryCard } from '@platform/components/features/content-editor/post-editor-view/components/summary-card/summary-card';
import { PublishBar } from '@platform/components/features/content-editor/publish-bar';
import { ArchivedTenantNotice } from '@platform/components/shared/archived-tenant-notice';
import { BackLink } from '@platform/components/shared/back-link';
import { PageStack } from '@platform/components/shared/page-stack';
import { isOutcomeSuccess } from '@shinefold/config';
import { useId } from 'react';

import { postEditorViewVariants } from './post-editor-view-variants';
import { type TPostSummarySetup, usePostSummary } from './use-post-summary';

export type TPostEditorViewProps = Omit<
  TContentEditorViewProps,
  'children' | 'hasPreviewPane'
> & {
  summary: TPostSummarySetup;
  newsletter: TPostNewsletterSetup;
};

export const PostEditorView = ({
  loaded,
  actions,
  setup,
  archivedAt,
  links,
  summary,
  newsletter,
}: TPostEditorViewProps) => {
  const archivedNoticeId = useId();
  const postSummary = usePostSummary(summary, loaded.document._id);
  const { publishContent, revert } = actions;
  const postActions: typeof actions = {
    ...actions,
    revert: {
      ...revert,
      unpublish: async (input) => {
        const result = await revert.unpublish(input);
        if (isOutcomeSuccess(result)) void postSummary.reload();
        return result;
      },
    },
    publishContent:
      publishContent &&
      (async (input) => {
        const result = await publishContent(input);
        if (isOutcomeSuccess(result)) void postSummary.reloadAfterPublish();
        return result;
      }),
    loadDraft: async () => {
      const result = await actions.loadDraft();
      if (isOutcomeSuccess(result)) void postSummary.reload();
      return result;
    },
  };

  return (
    <EditorDocumentProvider
      loaded={loaded}
      actions={postActions}
      setup={setup}
      readOnlyNoticeId={archivedAt && archivedNoticeId}
      listHref={links.back.href}
    >
      <PageStack className={postEditorViewVariants()}>
        <BackLink href={links.back.href}>{links.back.label}</BackLink>
        <PostEditorHeader links={links} actions={postActions} />
        <KeptLanguageNotice />
        <DocumentProblemAlert />
        {archivedAt && (
          <ArchivedTenantNotice id={archivedNoticeId} archivedAt={archivedAt} />
        )}
        <PostEditorColumns
          summaryCard={
            <SummaryCard
              summary={postSummary}
              isArchived={Boolean(archivedAt)}
            />
          }
          newsletter={newsletter}
        />
        <PublishBar previewHref={links.preview} />
      </PageStack>
    </EditorDocumentProvider>
  );
};

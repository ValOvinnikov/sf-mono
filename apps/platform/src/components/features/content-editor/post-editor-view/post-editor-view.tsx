'use client';

import type { TContentEditorViewProps } from '@platform/components/features/content-editor/content-editor-view';
import { DocumentProblemAlert } from '@platform/components/features/content-editor/document-problem-alert';
import { EditorDocumentProvider } from '@platform/components/features/content-editor/editor-document-provider';
import {
  ModuleSectionsProvider,
  type TModuleSectionsSetup,
} from '@platform/components/features/content-editor/fields/module-sections-field';
import { KeptLanguageNotice } from '@platform/components/features/content-editor/kept-language-notice';
import {
  PostAiAssistProvider,
  type TPostAiAssistSetup,
} from '@platform/components/features/content-editor/post-ai-assist-provider';
import { AiPublishPrompt } from '@platform/components/features/content-editor/post-editor-view/components/ai-publish-dialog/ai-publish-prompt';
import { AiReviewNotice } from '@platform/components/features/content-editor/post-editor-view/components/ai-review-notice/ai-review-notice';
import type { TPostNewsletterSetup } from '@platform/components/features/content-editor/post-editor-view/components/newsletter-card/newsletter-card';
import { PostEditorColumns } from '@platform/components/features/content-editor/post-editor-view/components/post-editor-columns/post-editor-columns';
import { PostEditorHeader } from '@platform/components/features/content-editor/post-editor-view/components/post-editor-header/post-editor-header';
import { SectionsCard } from '@platform/components/features/content-editor/post-editor-view/components/sections-card/sections-card';
import { SummaryCard } from '@platform/components/features/content-editor/post-editor-view/components/summary-card/summary-card';
import { PublishSetContext } from '@platform/components/features/content-editor/publish-action';
import { PublishBar } from '@platform/components/features/content-editor/publish-bar';
import { ArchivedTenantNotice } from '@platform/components/shared/archived-tenant-notice';
import { BackLink } from '@platform/components/shared/back-link';
import { PageStack } from '@platform/components/shared/page-stack';
import type { TPublishContentResult } from '@platform/server/content/publish-content-result';
import type { TPublishSetResult } from '@platform/server/content/publish-set/publish-set-types';
import { isOutcomeSuccess } from '@shinefold/config';
import { type ReactNode, useId } from 'react';

import { postEditorViewVariants } from './post-editor-view-variants';
import { type TPostSummarySetup, usePostSummary } from './use-post-summary';

export type TPostEditorViewProps = Omit<
  TContentEditorViewProps,
  'children' | 'hasPreviewPane'
> & {
  post: {
    summary: TPostSummarySetup;
    newsletter: TPostNewsletterSetup;
    aiAssist: TPostAiAssistSetup;
  };
  sections: TModuleSectionsSetup & { template: ReactNode };
};

export const PostEditorView = ({
  loaded,
  actions,
  setup,
  archivedAt,
  links,
  post: { summary, newsletter, aiAssist },
  sections: { template, ...sectionsSetup },
}: TPostEditorViewProps) => {
  const archivedNoticeId = useId();
  const postSummary = usePostSummary(summary, loaded.document._id);
  const { publishContent, publishSet, revert } = actions;
  const reloadSummaryOnSuccess = (
    result: TPublishContentResult | TPublishSetResult,
  ) => {
    if (isOutcomeSuccess(result)) void postSummary.reloadAfterPublish();
  };
  const reloadingSummary =
    <TInput, TResult extends TPublishContentResult | TPublishSetResult>(
      publish: (input: TInput) => Promise<TResult>,
    ) =>
    async (input: TInput) => {
      const result = await publish(input);
      reloadSummaryOnSuccess(result);
      return result;
    };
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
    publishContent: publishContent && reloadingSummary(publishContent),
    publishSet: publishSet && {
      publish: reloadingSummary(publishSet.publish),
      copyForThisPage:
        publishSet.copyForThisPage &&
        reloadingSummary(publishSet.copyForThisPage),
    },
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
      listHref={links.list}
    >
      <PublishSetContext value={postActions.publishSet}>
        <PostAiAssistProvider summary={postSummary} setup={aiAssist}>
          <AiPublishPrompt>
            <ModuleSectionsProvider {...sectionsSetup}>
              <PageStack className={postEditorViewVariants()}>
                {links.back && (
                  <BackLink href={links.back.href}>{links.back.label}</BackLink>
                )}
                <PostEditorHeader links={links} actions={postActions} />
                <KeptLanguageNotice />
                <AiReviewNotice />
                <DocumentProblemAlert />
                {archivedAt && (
                  <ArchivedTenantNotice
                    id={archivedNoticeId}
                    archivedAt={archivedAt}
                  />
                )}
                <PostEditorColumns
                  summaryCard={
                    <SummaryCard
                      summary={postSummary}
                      isArchived={Boolean(archivedAt)}
                    />
                  }
                  newsletter={newsletter}
                  sectionsCard={<SectionsCard templateSections={template} />}
                />
                <PublishBar previewHref={links.preview} />
              </PageStack>
            </ModuleSectionsProvider>
          </AiPublishPrompt>
        </PostAiAssistProvider>
      </PublishSetContext>
    </EditorDocumentProvider>
  );
};

'use client';

import type { TContentEditorViewProps } from '@platform/components/features/content-editor/content-editor-view';
import { EditorDocumentProvider } from '@platform/components/features/content-editor/editor-document-provider';
import { KeptLanguageNotice } from '@platform/components/features/content-editor/kept-language-notice';
import type { TPostNewsletterActions } from '@platform/components/features/content-editor/post-editor-view/components/newsletter-card/newsletter-card';
import { PostEditorColumns } from '@platform/components/features/content-editor/post-editor-view/components/post-editor-columns/post-editor-columns';
import { PostEditorHeader } from '@platform/components/features/content-editor/post-editor-view/components/post-editor-header/post-editor-header';
import { PublishBar } from '@platform/components/features/content-editor/publish-bar';
import { ArchivedTenantNotice } from '@platform/components/shared/archived-tenant-notice';
import { BackLink } from '@platform/components/shared/back-link';
import { PageStack } from '@platform/components/shared/page-stack';
import { useId } from 'react';

import { postEditorViewVariants } from './post-editor-view-variants';

type TPostEditorViewProps = Omit<
  TContentEditorViewProps,
  'children' | 'hasPreviewPane'
> & {
  newsletter: TPostNewsletterActions;
};

export const PostEditorView = ({
  loaded,
  actions,
  setup,
  archivedAt,
  links,
  newsletter,
}: TPostEditorViewProps) => {
  const archivedNoticeId = useId();

  return (
    <EditorDocumentProvider
      loaded={loaded}
      actions={actions}
      setup={setup}
      readOnlyNoticeId={archivedAt && archivedNoticeId}
      listHref={links.back.href}
    >
      <PageStack className={postEditorViewVariants()}>
        <BackLink href={links.back.href}>{links.back.label}</BackLink>
        <PostEditorHeader links={links} actions={actions} />
        <KeptLanguageNotice />
        {archivedAt && (
          <ArchivedTenantNotice id={archivedNoticeId} archivedAt={archivedAt} />
        )}
        <PostEditorColumns newsletter={newsletter} />
        <PublishBar />
      </PageStack>
    </EditorDocumentProvider>
  );
};

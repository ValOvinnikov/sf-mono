'use client';

import { ContentDocumentFormProvider } from '@platform/components/features/content-editor/content-document-form';
import type { TContentEditorViewProps } from '@platform/components/features/content-editor/content-editor-view';
import { PostEditorColumns } from '@platform/components/features/content-editor/post-editor-view/components/post-editor-columns/post-editor-columns';
import { PostEditorHeader } from '@platform/components/features/content-editor/post-editor-view/components/post-editor-header/post-editor-header';
import { PublishBar } from '@platform/components/features/content-editor/publish-bar';
import { ArchivedTenantNotice } from '@platform/components/shared/archived-tenant-notice';
import { BackLink } from '@platform/components/shared/back-link';
import { PageStack } from '@platform/components/shared/page-stack';
import { useId } from 'react';

import { postEditorViewVariants } from './post-editor-view-variants';

export const PostEditorView = ({
  loaded,
  actions,
  context,
  references,
  site,
  archivedAt,
  back,
  previewHref,
}: TContentEditorViewProps) => {
  const archivedNoticeId = useId();

  return (
    <ContentDocumentFormProvider
      loaded={loaded}
      actions={actions}
      context={context}
      references={references}
      site={site}
      readOnlyNoticeId={archivedAt && archivedNoticeId}
    >
      <PageStack className={postEditorViewVariants()}>
        <BackLink href={back.href}>{back.label}</BackLink>
        <PostEditorHeader listHref={back.href} previewHref={previewHref} />
        {archivedAt && (
          <ArchivedTenantNotice id={archivedNoticeId} archivedAt={archivedAt} />
        )}
        <PostEditorColumns />
        <PublishBar />
      </PageStack>
    </ContentDocumentFormProvider>
  );
};

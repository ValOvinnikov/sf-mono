'use client';

import {
  ContentDocumentForm,
  ContentDocumentFormProvider,
  type TContentReferences,
} from '@platform/components/features/content-editor/content-document-form';
import { DocumentStatusBadge } from '@platform/components/features/content-editor/content-editor-view/components/document-status-badge/document-status-badge';
import { DocumentTitle } from '@platform/components/features/content-editor/content-editor-view/components/document-title/document-title';
import { MoreActions } from '@platform/components/features/content-editor/content-editor-view/components/more-actions/more-actions';
import { PublishAction } from '@platform/components/features/content-editor/content-editor-view/components/publish-action/publish-action';
import { PublishBar } from '@platform/components/features/content-editor/content-editor-view/components/publish-bar/publish-bar';
import { SaveStatus } from '@platform/components/features/content-editor/content-editor-view/components/save-status/save-status';
import { ArchivedTenantNotice } from '@platform/components/shared/archived-tenant-notice';
import { PageHeader } from '@platform/components/shared/page-header';
import { PageStack } from '@platform/components/shared/page-stack';
import type { TContentDocumentStatus } from '@platform/constants/content-editor';
import type { TContentModelContext } from '@shinefold/config/content-model';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { useId } from 'react';

import { contentEditorViewVariants } from './content-editor-view-variants';

export type TContentEditorViewProps = {
  document: TContentDocument;
  status: TContentDocumentStatus;
  context: TContentModelContext;
  references: TContentReferences;
  siteAddress: string;
  archivedAt: TMaybeUndefined<Date>;
};

export const ContentEditorView = ({
  document,
  status,
  context,
  references,
  siteAddress,
  archivedAt,
}: TContentEditorViewProps) => {
  const archivedNoticeId = useId();
  const { root, desktopOnly } = contentEditorViewVariants();

  return (
    <ContentDocumentFormProvider
      initialDocument={document}
      context={context}
      references={references}
      siteAddress={siteAddress}
      archivedNoticeId={archivedAt ? archivedNoticeId : undefined}
    >
      <PageStack className={root()}>
        <PageHeader
          title={<DocumentTitle />}
          badges={<DocumentStatusBadge status={status} />}
          actions={
            <>
              <SaveStatus />
              <MoreActions />
              <div className={desktopOnly()}>
                <PublishAction />
              </div>
            </>
          }
        />
        {archivedAt && (
          <ArchivedTenantNotice id={archivedNoticeId} archivedAt={archivedAt} />
        )}
        <ContentDocumentForm />
        <PublishBar />
      </PageStack>
    </ContentDocumentFormProvider>
  );
};

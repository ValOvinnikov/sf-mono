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
import { Alert } from '@platform/components/shared/alert';
import { ArchivedTenantNotice } from '@platform/components/shared/archived-tenant-notice';
import { PageHeader } from '@platform/components/shared/page-header';
import { PageStack } from '@platform/components/shared/page-stack';
import type { TContentDocumentStatus } from '@platform/constants/content-editor';
import type { TSaveContentDraft } from '@platform/server/content/save-content-draft-action';
import { isAutomaticRedirectDocument } from '@platform/utils/automatic-redirect/automatic-redirect';
import { ALERT_TYPE } from '@shinefold/config/constants';
import type { TContentModelContext } from '@shinefold/config/content-model';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { contentEditorViewVariants } from './content-editor-view-variants';

export type TContentEditorViewProps = {
  document: TContentDocument;
  revision: number;
  saveDraft: TSaveContentDraft;
  status: TContentDocumentStatus;
  context: TContentModelContext;
  references: TContentReferences;
  siteAddress: string;
  archivedAt: TMaybeUndefined<Date>;
};

export const ContentEditorView = ({
  document,
  revision,
  saveDraft,
  status,
  context,
  references,
  siteAddress,
  archivedAt,
}: TContentEditorViewProps) => {
  const t = useTranslations('contentEditor');
  const archivedNoticeId = useId();
  const automaticNoticeId = useId();
  const isAutomatic = isAutomaticRedirectDocument(document);
  const readOnlyNoticeId = [
    archivedAt && archivedNoticeId,
    isAutomatic && automaticNoticeId,
  ].find(isString);
  const { root, desktopOnly } = contentEditorViewVariants();

  return (
    <ContentDocumentFormProvider
      initialDocument={document}
      revision={revision}
      saveDraft={saveDraft}
      context={context}
      references={references}
      siteAddress={siteAddress}
      readOnlyNoticeId={readOnlyNoticeId}
    >
      <PageStack className={root()}>
        <PageHeader
          title={<DocumentTitle />}
          badges={<DocumentStatusBadge loadedStatus={status} />}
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
        {isAutomatic && (
          <Alert
            id={automaticNoticeId}
            type={ALERT_TYPE.INFO}
            description={t('automaticRedirectNotice')}
          />
        )}
        <ContentDocumentForm />
        <PublishBar />
      </PageStack>
    </ContentDocumentFormProvider>
  );
};

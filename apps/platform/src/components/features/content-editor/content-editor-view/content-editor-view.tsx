'use client';

import { ChangedElsewhereDialog } from '@platform/components/features/content-editor/changed-elsewhere-dialog';
import type { TChangedElsewhereActions } from '@platform/components/features/content-editor/changed-elsewhere-dialog/use-changed-elsewhere-choice';
import {
  ContentDocumentForm,
  ContentDocumentFormProvider,
  type TContentDocumentActions,
  type TContentDocumentSetup,
} from '@platform/components/features/content-editor/content-document-form';
import { DocumentStatusBadge } from '@platform/components/features/content-editor/content-editor-view/components/document-status-badge/document-status-badge';
import { DocumentTitle } from '@platform/components/features/content-editor/content-editor-view/components/document-title/document-title';
import { DraftSaveStatus } from '@platform/components/features/content-editor/content-editor-view/components/draft-save-status/draft-save-status';
import { MoreActions } from '@platform/components/features/content-editor/content-editor-view/components/more-actions/more-actions';
import { PublishAction } from '@platform/components/features/content-editor/content-editor-view/components/publish-action/publish-action';
import { PublishBar } from '@platform/components/features/content-editor/content-editor-view/components/publish-bar/publish-bar';
import { Alert } from '@platform/components/shared/alert';
import { ArchivedTenantNotice } from '@platform/components/shared/archived-tenant-notice';
import { BackLink } from '@platform/components/shared/back-link';
import { PageHeader } from '@platform/components/shared/page-header';
import { PageStack } from '@platform/components/shared/page-stack';
import type { TReloadedContentDocument } from '@platform/server/content/load-content-draft-action';
import type { TContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import { ALERT_TYPE } from '@shinefold/config/constants';
import {
  isAutomaticRedirectDocument,
  isPermanentContentType,
} from '@shinefold/config/content-model';
import type { IWithChildren } from '@shinefold/config/react';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import { contentEditorViewVariants } from './content-editor-view-variants';

type TContentEditorBack = {
  href: string;
  label: string;
};

export type TContentEditorViewProps = Partial<IWithChildren> & {
  loaded: TContentEditorDocument;
  actions: TContentDocumentActions & TChangedElsewhereActions;
  setup: TContentDocumentSetup;
  archivedAt: TMaybeUndefined<Date>;
  back: TContentEditorBack;
};

export const ContentEditorView = ({
  loaded: initiallyLoaded,
  actions,
  setup: { context, references, site },
  archivedAt,
  back,
  children = <ContentDocumentForm />,
}: TContentEditorViewProps) => {
  const t = useTranslations('contentEditor');
  const [reloaded, setReloaded] = useState<TReloadedContentDocument>();
  const loaded = reloaded?.loaded ?? initiallyLoaded;
  const { moveToTrash } = actions;
  const archivedNoticeId = useId();
  const automaticNoticeId = useId();
  const isAutomatic = isAutomaticRedirectDocument(loaded.document);
  const readOnlyNoticeId = [
    archivedAt && archivedNoticeId,
    isAutomatic && automaticNoticeId,
  ].find(isString);
  const canMoveToTrash =
    !readOnlyNoticeId && !isPermanentContentType(loaded.document._type);
  const { root, desktopOnly } = contentEditorViewVariants();

  return (
    <ContentDocumentFormProvider
      key={loaded.revision}
      loaded={loaded}
      actions={actions}
      context={context}
      references={
        reloaded
          ? { ...references, documents: reloaded.referencedDocuments }
          : references
      }
      site={site}
      readOnlyNoticeId={readOnlyNoticeId}
    >
      <PageStack className={root()}>
        <BackLink href={back.href}>{back.label}</BackLink>
        <PageHeader
          title={<DocumentTitle listHref={back.href} />}
          badges={<DocumentStatusBadge />}
          actions={
            <>
              <DraftSaveStatus />
              {moveToTrash && canMoveToTrash && (
                <MoreActions moveToTrash={moveToTrash} listHref={back.href} />
              )}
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
        {children}
        <PublishBar />
        <ChangedElsewhereDialog
          loadDraft={actions.loadDraft}
          createContent={actions.createContent}
          listHref={back.href}
          onLoaded={setReloaded}
        />
      </PageStack>
    </ContentDocumentFormProvider>
  );
};

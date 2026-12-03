'use client';

import { ChangedElsewhereDialog } from '@platform/components/features/content-editor/changed-elsewhere-dialog';
import type { TChangedElsewhereActions } from '@platform/components/features/content-editor/changed-elsewhere-dialog/use-changed-elsewhere-choice';
import {
  ContentDocumentForm,
  ContentDocumentFormProvider,
  type TContentEditorSite,
  type TContentDocumentActions,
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
import { BackLink } from '@platform/components/shared/back-link';
import { PageHeader } from '@platform/components/shared/page-header';
import { PageStack } from '@platform/components/shared/page-stack';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import type { TContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import { ALERT_TYPE } from '@shinefold/config/constants';
import {
  isAutomaticRedirectDocument,
  isPermanentContentType,
  type TContentModelContext,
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
  section: TEditableContentSection;
  loaded: TContentEditorDocument;
  actions: TContentDocumentActions & TChangedElsewhereActions;
  context: TContentModelContext;
  references: TContentReferences;
  site: TContentEditorSite;
  archivedAt: TMaybeUndefined<Date>;
  back: TContentEditorBack;
};

export const ContentEditorView = ({
  section,
  loaded: initiallyLoaded,
  actions,
  context,
  references,
  site,
  archivedAt,
  back,
  children = <ContentDocumentForm />,
}: TContentEditorViewProps) => {
  const t = useTranslations('contentEditor');
  const [loaded, setLoaded] = useState(initiallyLoaded);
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
      references={references}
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
              <SaveStatus />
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
          section={section}
          loadDraft={actions.loadDraft}
          createContent={actions.createContent}
          onLoaded={setLoaded}
        />
      </PageStack>
    </ContentDocumentFormProvider>
  );
};

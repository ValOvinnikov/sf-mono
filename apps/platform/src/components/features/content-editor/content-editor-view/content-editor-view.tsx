'use client';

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
import { OpenPreviewButton } from '@platform/components/features/content-editor/content-editor-view/components/open-preview-button/open-preview-button';
import { PublishAction } from '@platform/components/features/content-editor/content-editor-view/components/publish-action/publish-action';
import { PublishBar } from '@platform/components/features/content-editor/content-editor-view/components/publish-bar/publish-bar';
import { SaveStatus } from '@platform/components/features/content-editor/content-editor-view/components/save-status/save-status';
import { Alert } from '@platform/components/shared/alert';
import { ArchivedTenantNotice } from '@platform/components/shared/archived-tenant-notice';
import { BackLink } from '@platform/components/shared/back-link';
import { PageHeader } from '@platform/components/shared/page-header';
import { PageStack } from '@platform/components/shared/page-stack';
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
import { useId } from 'react';

import { contentEditorViewVariants } from './content-editor-view-variants';

type TContentEditorBack = {
  href: string;
  label: string;
};

export type TContentEditorForm = {
  loaded: TContentEditorDocument;
  actions: TContentDocumentActions;
  context: TContentModelContext;
  references: TContentReferences;
  site: TContentEditorSite;
};

export type TContentEditorViewProps = Partial<IWithChildren> & {
  form: TContentEditorForm;
  archivedAt: TMaybeUndefined<Date>;
  back: TContentEditorBack;
  previewHref?: string;
};

export const ContentEditorView = ({
  form,
  archivedAt,
  back,
  previewHref,
  children = <ContentDocumentForm />,
}: TContentEditorViewProps) => {
  const t = useTranslations('contentEditor');
  const {
    actions: { moveToTrash },
    loaded: { document },
  } = form;
  const { href: listHref, label: backLabel } = back;
  const archivedNoticeId = useId();
  const automaticNoticeId = useId();
  const isAutomatic = isAutomaticRedirectDocument(document);
  const readOnlyNoticeId = [
    archivedAt && archivedNoticeId,
    isAutomatic && automaticNoticeId,
  ].find(isString);
  const canMoveToTrash =
    !readOnlyNoticeId && !isPermanentContentType(document._type);
  const { root, desktopOnly, tabletOnly } = contentEditorViewVariants({
    hasPreview: Boolean(previewHref),
  });

  return (
    <ContentDocumentFormProvider {...form} readOnlyNoticeId={readOnlyNoticeId}>
      <PageStack className={root()}>
        <BackLink href={listHref}>{backLabel}</BackLink>
        <PageHeader
          title={<DocumentTitle listHref={listHref} />}
          badges={<DocumentStatusBadge />}
          actions={
            <>
              <SaveStatus />
              {moveToTrash && canMoveToTrash && (
                <MoreActions moveToTrash={moveToTrash} listHref={listHref} />
              )}
              {previewHref && (
                <div className={tabletOnly()}>
                  <OpenPreviewButton href={previewHref} />
                </div>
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
        <PublishBar previewHref={previewHref} />
      </PageStack>
    </ContentDocumentFormProvider>
  );
};

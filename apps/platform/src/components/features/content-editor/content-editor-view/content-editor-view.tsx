'use client';

import {
  ContentDocumentForm,
  ContentDocumentFormProvider,
  type TContentEditorSite,
  type TContentDocumentActions,
  type TContentReferences,
} from '@platform/components/features/content-editor/content-document-form';
import { DocumentTitle } from '@platform/components/features/content-editor/content-editor-view/components/document-title/document-title';
import { DocumentStatusBadge } from '@platform/components/features/content-editor/document-status-badge';
import { EditorHeaderActions } from '@platform/components/features/content-editor/editor-header-actions';
import { OpenPreviewButton } from '@platform/components/features/content-editor/open-preview-button';
import { PublishBar } from '@platform/components/features/content-editor/publish-bar';
import { Alert } from '@platform/components/shared/alert';
import { ArchivedTenantNotice } from '@platform/components/shared/archived-tenant-notice';
import { BackLink } from '@platform/components/shared/back-link';
import { PageHeader } from '@platform/components/shared/page-header';
import { PageStack } from '@platform/components/shared/page-stack';
import type { TContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import { ALERT_TYPE } from '@shinefold/config/constants';
import {
  isAutomaticRedirectDocument,
  type TContentModelContext,
} from '@shinefold/config/content-model';
import type { IWithChildren } from '@shinefold/config/react';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { contentEditorViewVariants } from './content-editor-view-variants';

type TContentEditorLinks = {
  back: { href: string; label: string };
  preview: string;
};

export type TContentEditorViewProps = Partial<IWithChildren> & {
  loaded: TContentEditorDocument;
  actions: TContentDocumentActions;
  context: TContentModelContext;
  references: TContentReferences;
  site: TContentEditorSite;
  archivedAt: TMaybeUndefined<Date>;
  links: TContentEditorLinks;
  hasPreviewPane?: boolean;
};

export const ContentEditorView = ({
  loaded,
  actions,
  context,
  references,
  site,
  archivedAt,
  links: {
    back: { href: listHref, label: backLabel },
    preview,
  },
  hasPreviewPane = false,
  children = <ContentDocumentForm />,
}: TContentEditorViewProps) => {
  const t = useTranslations('contentEditor');
  const { document } = loaded;
  const { root, tabletOnly } = contentEditorViewVariants({ hasPreviewPane });
  const archivedNoticeId = useId();
  const automaticNoticeId = useId();
  const isAutomatic = isAutomaticRedirectDocument(document);
  const readOnlyNoticeId = [
    archivedAt && archivedNoticeId,
    isAutomatic && automaticNoticeId,
  ].find(isString);

  return (
    <ContentDocumentFormProvider
      loaded={loaded}
      actions={actions}
      context={context}
      references={references}
      site={site}
      readOnlyNoticeId={readOnlyNoticeId}
    >
      <PageStack className={root()}>
        <BackLink href={listHref}>{backLabel}</BackLink>
        <PageHeader
          title={<DocumentTitle listHref={listHref} />}
          badges={<DocumentStatusBadge />}
          actions={
            <EditorHeaderActions
              moveToTrash={actions.moveToTrash}
              listHref={listHref}
              preview={
                hasPreviewPane && (
                  <div className={tabletOnly()}>
                    <OpenPreviewButton href={preview}>
                      {t('openPreview')}
                    </OpenPreviewButton>
                  </div>
                )
              }
            />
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
        <PublishBar previewHref={hasPreviewPane ? preview : undefined} />
      </PageStack>
    </ContentDocumentFormProvider>
  );
};

'use client';

import {
  ContentDocumentForm,
  type TContentDocumentSetup,
  type TDocumentDuplicate,
  type TDocumentRevertActions,
} from '@platform/components/features/content-editor/content-document-form';
import { DocumentTitle } from '@platform/components/features/content-editor/content-editor-view/components/document-title/document-title';
import { PreviewBasePathContext } from '@platform/components/features/content-editor/content-preview-pane';
import { DocumentProblemAlert } from '@platform/components/features/content-editor/document-problem-alert';
import { DocumentStatusBadge } from '@platform/components/features/content-editor/document-status-badge';
import {
  EditorDocumentProvider,
  type TEditorDocumentActions,
} from '@platform/components/features/content-editor/editor-document-provider';
import { EditorHeaderActions } from '@platform/components/features/content-editor/editor-header-actions';
import { useEditorPreviewMemory } from '@platform/components/features/content-editor/editor-preview-memory';
import { KeptLanguageNotice } from '@platform/components/features/content-editor/kept-language-notice';
import { OwnerOnlyNotice } from '@platform/components/features/content-editor/owner-only-notice';
import { PreviewToggleButton } from '@platform/components/features/content-editor/preview-toggle-button';
import { PublishSetContext } from '@platform/components/features/content-editor/publish-action';
import { PublishBar } from '@platform/components/features/content-editor/publish-bar';
import { Alert } from '@platform/components/shared/alert';
import { ArchivedTenantNotice } from '@platform/components/shared/archived-tenant-notice';
import { BackLink } from '@platform/components/shared/back-link';
import { PageHeader } from '@platform/components/shared/page-header';
import { PageStack } from '@platform/components/shared/page-stack';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import { useViewOnlySection } from '@platform/context/content-viewer-provider';
import type { TPublishSetActions } from '@platform/server/content/publish-set/publish-set-types';
import type { TContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import { ALERT_TYPE } from '@shinefold/config/constants';
import { isAutomaticRedirectDocument } from '@shinefold/config/content-model';
import type { IWithChildren } from '@shinefold/config/react';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import type { TContentEditorHeading } from './content-editor-heading';
import { contentEditorViewVariants } from './content-editor-view-variants';

type TContentEditorLinks = {
  list: string;
  back?: { href: string; label: string };
  preview: TMaybeUndefined<string>;
  previewBasePath?: string;
  heading?: TContentEditorHeading;
};

export type TContentEditorViewProps = Partial<IWithChildren> & {
  loaded: TContentEditorDocument;
  actions: TEditorDocumentActions & {
    revert: TDocumentRevertActions;
    duplicate?: TDocumentDuplicate;
    publishSet?: TPublishSetActions;
  };
  setup: TContentDocumentSetup;
  archivedAt: TMaybeUndefined<Date>;
  links: TContentEditorLinks;
  hasPreviewPane?: boolean;
};

export const ContentEditorView = ({
  loaded,
  actions,
  setup,
  archivedAt,
  links: { list: listHref, back, preview, previewBasePath, heading },
  hasPreviewPane = false,
  children = <ContentDocumentForm />,
}: TContentEditorViewProps) => {
  const t = useTranslations('contentEditor');
  const { document } = loaded;
  const { isHidden: isPreviewHidden } = useEditorPreviewMemory();
  const { root } = contentEditorViewVariants({
    hasPreviewPane,
    isPreviewHidden: hasPreviewPane && isPreviewHidden,
  });
  const archivedNoticeId = useId();
  const automaticNoticeId = useId();
  const ownerOnlyNoticeId = useId();
  const isAutomatic = isAutomaticRedirectDocument(document);
  const viewOnlySection = useViewOnlySection(document._type);
  const readOnlyNoticeId = [
    viewOnlySection && ownerOnlyNoticeId,
    archivedAt && archivedNoticeId,
    isAutomatic && automaticNoticeId,
  ].find(isString);

  return (
    <EditorDocumentProvider
      loaded={loaded}
      actions={actions}
      setup={setup}
      readOnlyNoticeId={readOnlyNoticeId}
      listHref={listHref}
    >
      <PublishSetContext value={actions.publishSet}>
        <PageStack className={root()}>
          {back && <BackLink href={back.href}>{back.label}</BackLink>}
          <PageHeader
            title={<DocumentTitle listHref={listHref} />}
            description={heading?.description}
            badges={
              <>
                {heading && (
                  <StatusBadge tone={BADGE_TONE.NEUTRAL} hasDot={false}>
                    {heading.badge}
                  </StatusBadge>
                )}
                <DocumentStatusBadge />
              </>
            }
            isActionsFullWidthBelowMd={true}
            actions={
              <EditorHeaderActions
                actions={
                  archivedAt ? { ...actions, moveToTrash: undefined } : actions
                }
                listHref={listHref}
                previewToggle={hasPreviewPane && <PreviewToggleButton />}
              />
            }
          />
          <KeptLanguageNotice />
          <DocumentProblemAlert />
          <OwnerOnlyNotice id={ownerOnlyNoticeId} type={document._type} />
          {archivedAt && (
            <ArchivedTenantNotice
              id={archivedNoticeId}
              archivedAt={archivedAt}
            />
          )}
          {isAutomatic && (
            <Alert
              id={automaticNoticeId}
              type={ALERT_TYPE.INFO}
              description={t('automaticRedirectNotice')}
            />
          )}
          <PreviewBasePathContext
            value={hasPreviewPane ? previewBasePath : undefined}
          >
            {children}
          </PreviewBasePathContext>
          {!viewOnlySection && (
            <PublishBar previewHref={hasPreviewPane ? preview : undefined} />
          )}
        </PageStack>
      </PublishSetContext>
    </EditorDocumentProvider>
  );
};

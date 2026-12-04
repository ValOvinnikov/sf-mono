'use client';

import {
  useContentDocumentForm,
  useDocumentCrumb,
} from '@platform/components/features/content-editor/content-document-form';
import type { TContentEditorViewProps } from '@platform/components/features/content-editor/content-editor-view';
import { DocumentStatusBadge } from '@platform/components/features/content-editor/document-status-badge';
import {
  EditorHeaderActions,
  type TEditorHeaderActionsProps,
} from '@platform/components/features/content-editor/editor-header-actions';
import { OpenPreviewButton } from '@platform/components/features/content-editor/open-preview-button';
import { AddressLine } from '@platform/components/features/content-editor/post-editor-view/components/post-editor-header/components/address-line/address-line';
import { SampleBadge } from '@platform/components/features/content-editor/sample-badge';
import { PageHeader } from '@platform/components/shared/page-header';
import { useTranslations } from 'next-intl';

type TPostEditorHeaderProps = Pick<TContentEditorViewProps, 'links'> &
  Pick<TEditorHeaderActionsProps, 'actions'>;

export const PostEditorHeader = ({
  links: { back, preview },
  actions,
}: TPostEditorHeaderProps) => {
  const t = useTranslations('postEditor');
  const tContentEditor = useTranslations('contentEditor');
  const { document } = useContentDocumentForm();
  useDocumentCrumb(back.href);

  return (
    <PageHeader
      title={t('editPost')}
      description={<AddressLine />}
      badges={
        <>
          <DocumentStatusBadge />
          <SampleBadge documentId={document._id} />
        </>
      }
      isActionsFullWidthBelowMd={true}
      actions={
        <EditorHeaderActions
          actions={actions}
          listHref={back.href}
          preview={
            preview && (
              <OpenPreviewButton href={preview}>
                {tContentEditor('openPreview')}
              </OpenPreviewButton>
            )
          }
        />
      }
    />
  );
};

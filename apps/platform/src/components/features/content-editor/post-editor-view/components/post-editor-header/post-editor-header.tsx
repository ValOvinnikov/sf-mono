'use client';

import {
  type TContentDocumentActions,
  useContentDocumentForm,
  useDocumentCrumb,
} from '@platform/components/features/content-editor/content-document-form';
import type { TContentEditorViewProps } from '@platform/components/features/content-editor/content-editor-view';
import { DocumentStatusBadge } from '@platform/components/features/content-editor/document-status-badge';
import { EditorHeaderActions } from '@platform/components/features/content-editor/editor-header-actions';
import { SampleBadge } from '@platform/components/features/content-editor/sample-badge';
import { ExternalLinkButton } from '@platform/components/shared/external-link-button';
import { PageHeader } from '@platform/components/shared/page-header';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';

type TPostEditorHeaderProps = Pick<TContentEditorViewProps, 'links'> &
  Pick<TContentDocumentActions, 'moveToTrash'>;

export const PostEditorHeader = ({
  links: { back, preview },
  moveToTrash,
}: TPostEditorHeaderProps) => {
  const t = useTranslations('postEditor');
  const { document } = useContentDocumentForm();
  useDocumentCrumb(back.href);

  return (
    <PageHeader
      title={t('editPost')}
      badges={
        <>
          <DocumentStatusBadge />
          <SampleBadge documentId={document._id} />
        </>
      }
      actions={
        <EditorHeaderActions
          moveToTrash={moveToTrash}
          listHref={back.href}
          preview={
            <ExternalLinkButton
              href={preview}
              variant={BUTTON_VARIANT.SECONDARY}
              size={SIZE.LG}
            >
              {t('preview')}
            </ExternalLinkButton>
          }
        />
      }
    />
  );
};

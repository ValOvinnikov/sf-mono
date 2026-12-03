'use client';

import {
  useContentDocumentForm,
  useDocumentCrumb,
} from '@platform/components/features/content-editor/content-document-form';
import { DocumentStatusBadge } from '@platform/components/features/content-editor/document-status-badge';
import { MoreActions } from '@platform/components/features/content-editor/more-actions';
import { PublishAction } from '@platform/components/features/content-editor/publish-action';
import { SampleBadge } from '@platform/components/features/content-editor/sample-badge';
import { SaveStatus } from '@platform/components/features/content-editor/save-status';
import { LinkButton } from '@platform/components/shared/link-button';
import { PageHeader } from '@platform/components/shared/page-header';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { postEditorHeaderVariants } from './post-editor-header-variants';

type TPostEditorHeaderProps = {
  listHref: string;
  previewHref: string;
};

export const PostEditorHeader = ({
  listHref,
  previewHref,
}: TPostEditorHeaderProps) => {
  const t = useTranslations('postEditor');
  const { document } = useContentDocumentForm();
  const { desktopOnly } = postEditorHeaderVariants();
  useDocumentCrumb(listHref);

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
        <>
          <SaveStatus />
          <LinkButton
            href={previewHref}
            variant={BUTTON_VARIANT.SECONDARY}
            size={SIZE.LG}
            isNewTab={true}
          >
            {t('preview')}
          </LinkButton>
          <MoreActions />
          <div className={desktopOnly()}>
            <PublishAction />
          </div>
        </>
      }
    />
  );
};

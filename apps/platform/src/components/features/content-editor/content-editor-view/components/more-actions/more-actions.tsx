'use client';

import { ContentActionsMenu } from '@platform/components/features/content-editor/content-actions-menu';
import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { useRouter } from '@platform/i18n/navigation';
import type { TContentTrashResult } from '@platform/server/content/content-trash-access';
import { useContentDocumentTitle } from '@platform/utils/use-content-document-title/use-content-document-title';
import { useTranslations } from 'next-intl';

export type TContentDocumentTrash = {
  moveToTrash: () => Promise<TContentTrashResult>;
  listPath: string;
};

export type TMoreActionsProps = {
  trash: TContentDocumentTrash;
};

export const MoreActions = ({ trash }: TMoreActionsProps) => {
  const t = useTranslations('contentTrash');
  const router = useRouter();
  const { document, language, status } = useContentDocumentForm();
  const title = useContentDocumentTitle(document, language);
  const { moveToTrash, listPath } = trash;

  return (
    <ContentActionsMenu
      label={t('moreActions')}
      deletion={{
        title,
        status,
        moveToTrash,
        onDeleted: () => router.push(listPath),
      }}
    />
  );
};

'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { DocumentActionsMenu } from '@platform/components/features/content-editor/more-actions/components/document-actions-menu/document-actions-menu';
import { ConfirmDialog } from '@platform/components/shared/confirm-dialog';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { CONTENT_REVERT } from '@platform/constants/content-revert';
import { useRouter } from '@platform/i18n/navigation';
import type { TContentTrashResult } from '@platform/server/content/content-trash-access';
import type { TDocumentRevertActions } from '@platform/server/content/revert-content-result';
import { useContentDocumentTitle } from '@platform/utils/use-content-document-title/use-content-document-title';
import { isPermanentContentType } from '@shinefold/config/content-model';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { isTruthy } from 'remeda';

import { useDocumentRevert } from './use-document-revert';

export type TMoreActionsProps = Partial<TDocumentRevertActions> & {
  moveToTrash?: () => Promise<TContentTrashResult>;
  listHref: string;
};

export const MoreActions = ({
  moveToTrash,
  listHref,
  ...revertActions
}: TMoreActionsProps) => {
  const t = useTranslations('contentTrash');
  const tRevert = useTranslations('contentEditor.revert');
  const router = useRouter();
  const { document, language, status } = useContentDocumentForm();
  const title = useContentDocumentTitle(document, language);
  const { revert, choose, confirm } = useDocumentRevert(revertActions);
  const isPermanent = isPermanentContentType(document._type);
  const reverts = [
    revertActions.unpublish &&
      !isPermanent &&
      status !== CONTENT_DOCUMENT_STATUS.DRAFT &&
      CONTENT_REVERT.UNPUBLISH,
    revertActions.discardChanges &&
      status === CONTENT_DOCUMENT_STATUS.CHANGED &&
      CONTENT_REVERT.DISCARD,
  ].filter(isTruthy);
  const deletion =
    moveToTrash && !isPermanent
      ? { title, status, moveToTrash, onDeleted: () => router.push(listHref) }
      : undefined;

  if (!deletion && !hasLength(reverts)) return null;

  return (
    <ConfirmDialog onConfirm={confirm}>
      <DocumentActionsMenu
        label={t('moreActions')}
        deletion={deletion}
        reverts={reverts}
        onChoose={choose}
      />
      <ConfirmDialog.Content
        title={tRevert(`${revert}.title`, { title })}
        description={tRevert(`${revert}.description`)}
        confirmButtonLabel={tRevert(`${revert}.action`)}
        confirmingButtonLabel={tRevert(`${revert}.pending`)}
      />
    </ConfirmDialog>
  );
};

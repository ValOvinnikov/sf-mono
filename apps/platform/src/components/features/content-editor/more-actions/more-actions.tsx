'use client';

import {
  type TDocumentDuplicate,
  type TDocumentRevertActions,
  useContentDocumentForm,
} from '@platform/components/features/content-editor/content-document-form';
import { DocumentActionsMenu } from '@platform/components/features/content-editor/more-actions/components/document-actions-menu/document-actions-menu';
import { ConfirmDialog } from '@platform/components/shared/confirm-dialog';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { CONTENT_REVERT } from '@platform/constants/content-revert';
import { useRouter } from '@platform/i18n/navigation';
import type { TContentTrashResult } from '@platform/server/content/content-trash-access';
import { useContentDocumentTitle } from '@platform/utils/use-content-document-title/use-content-document-title';
import {
  isAutomaticRedirectDocument,
  isPermanentContentType,
} from '@shinefold/config/content-model';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { isTruthy } from 'remeda';

import { useDocumentRevert } from './use-document-revert';

export type TMoreActionsProps = {
  moveToTrash?: () => Promise<TContentTrashResult>;
  revert: TDocumentRevertActions;
  duplicate?: TDocumentDuplicate;
  listHref: string;
};

export const MoreActions = ({
  moveToTrash,
  revert: revertActions,
  duplicate,
  listHref,
}: TMoreActionsProps) => {
  const t = useTranslations('contentTrash');
  const tRevert = useTranslations('contentEditor.revert');
  const router = useRouter();
  const { document, language, status } = useContentDocumentForm();
  const title = useContentDocumentTitle(document, language);
  const { revert, choose, confirm } = useDocumentRevert(revertActions);
  const isPermanent = isPermanentContentType(document._type);
  const isAutomatic = isAutomaticRedirectDocument(document);
  const reverts = isAutomatic
    ? []
    : [
        !isPermanent &&
          status !== CONTENT_DOCUMENT_STATUS.DRAFT &&
          CONTENT_REVERT.UNPUBLISH,
        status === CONTENT_DOCUMENT_STATUS.CHANGED && CONTENT_REVERT.DISCARD,
      ].filter(isTruthy);
  const deletion =
    moveToTrash && !isPermanent
      ? { title, status, moveToTrash, onDeleted: () => router.push(listHref) }
      : undefined;

  const duplication = isPermanent || isAutomatic ? undefined : duplicate;

  if (!deletion && !duplication && !hasLength(reverts)) return null;

  return (
    <ConfirmDialog onConfirm={confirm}>
      <DocumentActionsMenu
        label={t('moreActions')}
        deletion={deletion}
        reverts={reverts}
        duplicate={duplication}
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

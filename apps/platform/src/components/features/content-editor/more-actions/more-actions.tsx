'use client';

import {
  type TDocumentDuplicate,
  type TDocumentRevertActions,
  useContentDocumentForm,
} from '@platform/components/features/content-editor/content-document-form';
import { DocumentInUseDialog } from '@platform/components/features/content-editor/document-in-use-dialog';
import { DocumentActionsMenu } from '@platform/components/features/content-editor/more-actions/components/document-actions-menu/document-actions-menu';
import { usePublishDate } from '@platform/components/features/content-editor/publish-date';
import { ConfirmDialog } from '@platform/components/shared/confirm-dialog';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import {
  CONTENT_REVERT,
  DOCUMENT_IN_USE_ACTION,
  type TContentRevert,
} from '@platform/constants/content-revert';
import { useCanTakeContentAction } from '@platform/context/content-viewer-provider';
import { useRouter } from '@platform/i18n/navigation';
import type { TContentTrashResult } from '@platform/server/content/content-trash-access';
import { useContentDocumentTitle } from '@platform/utils/use-content-document-title/use-content-document-title';
import {
  isAutomaticRedirectDocument,
  isPermanentContentType,
} from '@shinefold/config/content-model';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { isTruthy } from 'remeda';

import { revertCopyKey } from './revert-copy-key';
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
  const tOwnerOnly = useTranslations('contentEditor.ownerOnly');
  const can = useCanTakeContentAction();
  const router = useRouter();
  const triggerId = useId();
  const { document, language, status, publishedAt } = useContentDocumentForm();
  const { isAheadOfNow, formatDate } = usePublishDate();
  const title = useContentDocumentTitle(document, language);
  const isGoingLiveLater = Boolean(publishedAt && isAheadOfNow(publishedAt));
  const copyKeyOf = (choice: TContentRevert) =>
    revertCopyKey(choice, isGoingLiveLater);
  const { revert, inUsePlaces, clearInUsePlaces, choose, confirm } =
    useDocumentRevert(revertActions, copyKeyOf);
  const copyKey = copyKeyOf(revert);
  const { _type: type } = document;
  const isPermanent = isPermanentContentType(type);
  const isAutomatic = isAutomaticRedirectDocument(document);
  const canUnpublish = can(type, CONTENT_ACTION.UNPUBLISH);
  const canMoveToTrash = can(type, CONTENT_ACTION.MOVE_TO_TRASH);
  const reverts = isAutomatic
    ? []
    : [
        !isPermanent &&
          canUnpublish &&
          status !== CONTENT_DOCUMENT_STATUS.DRAFT &&
          CONTENT_REVERT.UNPUBLISH,
        status === CONTENT_DOCUMENT_STATUS.CHANGED &&
          can(type, CONTENT_ACTION.DISCARD) &&
          CONTENT_REVERT.DISCARD,
      ].filter(isTruthy);
  const deletion =
    moveToTrash && !isPermanent && canMoveToTrash
      ? { title, status, moveToTrash, onDeleted: () => router.push(listHref) }
      : undefined;

  const duplication =
    isPermanent || isAutomatic || !can(type, CONTENT_ACTION.DUPLICATE)
      ? undefined
      : duplicate;
  const isPageLimited = !isPermanent && !(canUnpublish && canMoveToTrash);

  if (!deletion && !duplication && !hasLength(reverts)) return null;

  return (
    <>
      <ConfirmDialog onConfirm={confirm}>
        <DocumentActionsMenu
          label={t('moreActions')}
          triggerId={triggerId}
          deletion={deletion}
          reverts={reverts}
          duplicate={duplication}
          copyKeyOf={copyKeyOf}
          onChoose={choose}
          footnote={isPageLimited ? tOwnerOnly('pageNote') : undefined}
        />
        <ConfirmDialog.Content
          title={tRevert(`${copyKey}.title`, { title })}
          description={tRevert(
            `${copyKey}.description`,
            publishedAt && { date: formatDate(publishedAt) },
          )}
          confirmButtonLabel={tRevert(`${copyKey}.action`)}
          confirmingButtonLabel={tRevert(`${copyKey}.pending`)}
        />
      </ConfirmDialog>
      <DocumentInUseDialog
        title={title}
        action={DOCUMENT_IN_USE_ACTION.UNPUBLISH}
        places={inUsePlaces}
        returnFocusId={triggerId}
        onClose={clearInUsePlaces}
      />
    </>
  );
};

'use client';

import {
  DeleteConfirmDialog,
  type TContentDeletion,
} from '@platform/components/features/content-editor/content-actions-menu/components/delete-confirm-dialog/delete-confirm-dialog';
import { DeleteMenuItem } from '@platform/components/features/content-editor/content-actions-menu/components/delete-menu-item/delete-menu-item';
import { DuplicateMenuItem } from '@platform/components/features/content-editor/content-actions-menu/components/duplicate-menu-item/duplicate-menu-item';
import type { TDocumentDuplicate } from '@platform/components/features/content-editor/content-document-form';
import { MoreActionsMenu } from '@platform/components/shared/more-actions-menu';
import { Spinner } from '@platform/components/shared/spinner';
import { useNewContentDocument } from '@platform/utils/use-new-content-document/use-new-content-document';
import { SIZE } from '@shinefold/config';
import type { IWithChildren } from '@shinefold/config/react';
import { useTranslations } from 'next-intl';
import { type ReactNode, useId } from 'react';

import { contentActionsMenuVariants } from './content-actions-menu-variants';

export type TContentActionsMenuProps = Partial<IWithChildren> & {
  label: string;
  leading?: ReactNode;
  deletion?: TContentDeletion;
  duplicate?: TDocumentDuplicate;
  isInBar?: boolean;
  triggerId?: string;
};

export const ContentActionsMenu = ({
  label,
  leading,
  deletion,
  duplicate,
  isInBar,
  triggerId,
  children,
}: TContentActionsMenuProps) => {
  const t = useTranslations('contentList');
  const ownTriggerId = useId();
  const menuTriggerId = triggerId ?? ownTriggerId;
  const { isPending, open } = useNewContentDocument(duplicate?.listPath);
  const { root, spinner } = contentActionsMenuVariants();
  const menu = (
    <MoreActionsMenu label={label} isInBar={isInBar} triggerId={menuTriggerId}>
      {leading}
      {duplicate && (
        <DuplicateMenuItem
          isPending={isPending}
          onDuplicate={() => open(duplicate.request, 'duplicateFailed')}
        />
      )}
      {children}
      {deletion && <DeleteMenuItem lockedReason={deletion.lockedReason} />}
    </MoreActionsMenu>
  );

  return (
    <div className={root()}>
      {isPending && (
        <Spinner
          label={t('duplicating')}
          size={SIZE.SM}
          className={spinner()}
        />
      )}
      {deletion ? (
        <DeleteConfirmDialog deletion={deletion} returnFocusId={menuTriggerId}>
          {menu}
        </DeleteConfirmDialog>
      ) : (
        menu
      )}
    </div>
  );
};

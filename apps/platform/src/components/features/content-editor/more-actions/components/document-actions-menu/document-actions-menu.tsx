'use client';

import { Menu } from '@base-ui/react/menu';
import {
  ContentActionsMenu,
  type TContentDeletion,
} from '@platform/components/features/content-editor/content-actions-menu';
import type { TDocumentDuplicate } from '@platform/components/features/content-editor/content-document-form';
import { PageOwnerOnlyNote } from '@platform/components/features/content-editor/more-actions/components/page-owner-only-note/page-owner-only-note';
import { useConfirmDialogContext } from '@platform/components/shared/confirm-dialog';
import { IconMenuItem } from '@platform/components/shared/icon-menu-item';
import { menuSurfaceVariants } from '@platform/components/shared/menu-surface';
import {
  CONTENT_REVERT_ICON,
  type TContentRevert,
  type TContentRevertCopy,
} from '@platform/constants/content-revert';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

type TDocumentActionsMenuProps = {
  label: string;
  triggerId: string;
  deletion?: TContentDeletion;
  reverts: readonly TContentRevert[];
  duplicate?: TDocumentDuplicate;
  copyKeyOf: (revert: TContentRevert) => TContentRevertCopy;
  onChoose: (revert: TContentRevert) => void;
};

export const DocumentActionsMenu = ({
  label,
  triggerId,
  deletion,
  reverts,
  duplicate,
  copyKeyOf,
  onChoose,
}: TDocumentActionsMenuProps) => {
  const t = useTranslations('contentEditor.revert');
  const { requestOpenChange } = useConfirmDialogContext();
  const { separator } = menuSurfaceVariants();

  return (
    <ContentActionsMenu
      label={label}
      triggerId={triggerId}
      deletion={deletion}
      duplicate={duplicate}
      isInBar={true}
      leading={
        <>
          {reverts.map((revert) => (
            <IconMenuItem
              key={revert}
              icon={CONTENT_REVERT_ICON[revert]}
              onClick={() => {
                onChoose(revert);
                requestOpenChange(true);
              }}
            >
              {t(`${copyKeyOf(revert)}.action`)}
            </IconMenuItem>
          ))}
          {hasLength(reverts) && (duplicate || deletion) && (
            <Menu.Separator className={separator()} />
          )}
        </>
      }
    >
      <PageOwnerOnlyNote />
    </ContentActionsMenu>
  );
};

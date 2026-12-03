'use client';

import { Menu } from '@base-ui/react/menu';
import { IconSoloControl } from '@platform/components/shared/icon-solo-control';
import {
  MENU_SIDE_OFFSET,
  menuSurfaceVariants,
} from '@platform/components/shared/menu-surface';
import { Spinner } from '@platform/components/shared/spinner';
import { duplicateContentDocumentAction } from '@platform/server/content/duplicate-content-document-action';
import type { TContentListTarget } from '@platform/utils/content-list-query/content-list-query';
import { useNewContentDocument } from '@platform/utils/use-new-content-document/use-new-content-document';
import { ICONS, SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { contentRowMenuVariants } from './content-row-menu-variants';

export type TContentRowMenuProps = {
  target: TContentListTarget;
  documentId: string;
  title: string;
  children?: ReactNode;
};

export const ContentRowMenu = ({
  target,
  documentId,
  title,
  children,
}: TContentRowMenuProps) => {
  const { tenantId, section, listPath } = target;
  const t = useTranslations('contentList');
  const { isPending, open } = useNewContentDocument(listPath);
  const { positioner, popup, item } = menuSurfaceVariants();
  const { root } = contentRowMenuVariants();
  const label = t('rowActionsLabel', { title });

  return (
    <div className={root()}>
      {isPending && <Spinner label={t('duplicating')} size={SIZE.SM} />}
      <Menu.Root>
        <IconSoloControl
          ariaLabel={label}
          tooltip={label}
          icon={ICONS.MORE}
          isTooltipEndAligned={true}
          control={<Menu.Trigger />}
        />
        <Menu.Portal>
          <Menu.Positioner
            align="end"
            sideOffset={MENU_SIDE_OFFSET}
            className={positioner()}
          >
            <Menu.Popup aria-label={label} className={popup()}>
              <Menu.Item
                className={item()}
                disabled={isPending}
                onClick={() =>
                  open(
                    () =>
                      duplicateContentDocumentAction(
                        tenantId,
                        section,
                        documentId,
                      ),
                    'duplicateFailed',
                  )
                }
              >
                {t('duplicateAction')}
              </Menu.Item>
              {children}
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </div>
  );
};

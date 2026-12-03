'use client';

import { Menu } from '@base-ui/react/menu';
import { Button } from '@platform/components/shared/button';
import { Icon } from '@platform/components/shared/icon';
import {
  MENU_SIDE_OFFSET,
  menuSurfaceVariants,
} from '@platform/components/shared/menu-surface';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { ICON_SIZE } from '@platform/constants/icon';
import { createContentDocumentAction } from '@platform/server/content/create-content-document-action';
import type { TContentListTarget } from '@platform/utils/content-list-query/content-list-query';
import { useNewContentDocument } from '@platform/utils/use-new-content-document/use-new-content-document';
import { ICONS } from '@shinefold/config';
import { isPermanentContentType } from '@shinefold/config/content-model';
import { hasArrayGotMultipleItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

export type TNewContentActionProps = {
  target: TContentListTarget;
};

export const NewContentAction = ({ target }: TNewContentActionProps) => {
  const { tenantId, section, listPath } = target;
  const t = useTranslations('contentList');
  const tEditor = useTranslations('contentEditor');
  const { isPending, open } = useNewContentDocument(listPath);
  const newTypes = CONTENT_SECTION_EDITORS[section].types.filter(
    (type) => !isPermanentContentType(type),
  );
  const [firstType] = newTypes;
  const { positioner, popup, item } = menuSurfaceVariants();
  const label = tEditor(`sections.${section}.newAction`);

  const create = (type: string) =>
    open(
      () => createContentDocumentAction(tenantId, section, type),
      'createFailed',
    );

  if (!firstType) return null;

  const content = (
    <>
      <Icon name={ICONS.PLUS} size={ICON_SIZE.XL} />
      {label}
    </>
  );

  if (!hasArrayGotMultipleItems(newTypes)) {
    return (
      <Button
        variant={BUTTON_VARIANT.PRIMARY}
        focusGround={FOCUS_RING_GROUND.BG}
        isPending={isPending}
        pendingLabel={t('creating')}
        onClick={() => create(firstType)}
      >
        {content}
      </Button>
    );
  }

  return (
    <Menu.Root>
      <Menu.Trigger
        render={
          <Button
            variant={BUTTON_VARIANT.PRIMARY}
            focusGround={FOCUS_RING_GROUND.BG}
            isPending={isPending}
            pendingLabel={t('creating')}
          />
        }
      >
        {content}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          align="end"
          sideOffset={MENU_SIDE_OFFSET}
          className={positioner()}
        >
          <Menu.Popup aria-label={t('newKindLabel')} className={popup()}>
            {newTypes.map((type) => (
              <Menu.Item
                key={type}
                className={item()}
                onClick={() => create(type)}
              >
                {t(`kinds.${type}`)}
              </Menu.Item>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
};

'use client';

import { Menu } from '@base-ui/react/menu';
import { Button } from '@platform/components/shared/button';
import { Icon } from '@platform/components/shared/icon';
import { LockedReason } from '@platform/components/shared/locked-reason';
import { menuSurfaceVariants } from '@platform/components/shared/menu-surface';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { ICON_SIZE } from '@platform/constants/icon';
import { ICONS } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasArrayGotMultipleItems } from '@shinefold/utils/primitives';
import { useId } from 'react';

import { listAddVariants } from './list-add-variants';

export type TListAddOption = { type: string; name: string };

type TListAddProps = {
  label: string;
  options: readonly TListAddOption[];
  onAdd: (type: string) => void;
  lockReason: TMaybeUndefined<string>;
  isLink: boolean;
};

export const ListAdd = ({
  label,
  options,
  onAdd,
  lockReason,
  isLink,
}: TListAddProps) => {
  const lockId = useId();
  const { root, row, link } = listAddVariants();
  const surface = menuSurfaceVariants();
  const [firstOption] = options;
  const isMenu = hasArrayGotMultipleItems(options) && !lockReason;
  const triggerClassName = isLink ? link() : row();
  const content = (
    <>
      <Icon name={ICONS.PLUS} size={ICON_SIZE.SM} />
      {label}
    </>
  );

  return (
    <div className={root()}>
      {isMenu ? (
        <Menu.Root>
          <Menu.Trigger className={triggerClassName}>{content}</Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner
              side="bottom"
              align="start"
              sideOffset={4}
              className={surface.positioner()}
            >
              <Menu.Popup aria-label={label} className={surface.popup()}>
                {options.map(({ type, name }) => (
                  <Menu.Item
                    key={type}
                    onClick={() => onAdd(type)}
                    className={surface.item()}
                  >
                    {name}
                  </Menu.Item>
                ))}
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      ) : (
        <Button
          variant={isLink ? BUTTON_VARIANT.LINK : BUTTON_VARIANT.UNSTYLED}
          isAriaDisabled={Boolean(lockReason)}
          aria-describedby={lockReason && lockId}
          onClick={() => firstOption && onAdd(firstOption.type)}
          className={triggerClassName}
        >
          {content}
        </Button>
      )}
      {lockReason && (
        <LockedReason id={lockId} isFieldDescription={false}>
          {lockReason}
        </LockedReason>
      )}
    </div>
  );
};

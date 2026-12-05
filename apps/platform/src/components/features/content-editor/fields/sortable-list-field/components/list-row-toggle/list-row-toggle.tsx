'use client';

import { Button } from '@platform/components/shared/button';
import { IconSoloButton } from '@platform/components/shared/icon-solo-button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { ICONS, SIZE } from '@shinefold/config';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import type { RefObject } from 'react';

type TListRowToggleProps = {
  title: string;
  panelId: TMaybeUndefined<string>;
  editKey: string;
  editRef: RefObject<TMaybeNull<HTMLButtonElement>>;
  disclosure: { isOpen: boolean; onOpenChange: (isOpen: boolean) => void };
  classNames: { edit: string; close: string };
};

export const ListRowToggle = ({
  title,
  panelId,
  editKey,
  editRef,
  disclosure: { isOpen, onOpenChange },
  classNames,
}: TListRowToggleProps) => {
  const t = useTranslations('sortableListField');

  return (
    <>
      <Button
        ref={editRef}
        size={SIZE.XS}
        variant={BUTTON_VARIANT.SECONDARY}
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={t(`${editKey}Item`, { title })}
        onClick={() => onOpenChange(!isOpen)}
        className={classNames.edit}
      >
        {t(editKey)}
      </Button>
      {isOpen && panelId && (
        <IconSoloButton
          ariaLabel={t('closeItem', { title })}
          disclosure={{ isExpanded: isOpen, controls: panelId }}
          icon={ICONS.X}
          onClick={() => onOpenChange(false)}
          className={classNames.close}
        />
      )}
    </>
  );
};

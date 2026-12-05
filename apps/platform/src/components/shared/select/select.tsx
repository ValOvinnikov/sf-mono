'use client';

import { Select as BaseSelect } from '@base-ui/react/select';
import { SelectItem } from '@platform/components/shared/select/components/item/select-item';
import { SelectItemText } from '@platform/components/shared/select/components/item-text/select-item-text';
import { SelectPopup } from '@platform/components/shared/select/components/popup/select-popup';
import { SelectSeparator } from '@platform/components/shared/select/components/separator/select-separator';
import { SelectTrigger } from '@platform/components/shared/select/components/trigger/select-trigger';
import type { TCompoundComponent } from '@platform/lib/react';
import type { TMaybeNull } from '@shinefold/config';
import { isNull } from '@shinefold/utils/primitives';
import type { ElementType, ReactNode } from 'react';

const SelectParts = {
  Trigger: SelectTrigger,
  Popup: SelectPopup,
  Item: SelectItem,
  ItemText: SelectItemText,
  Separator: SelectSeparator,
} satisfies Record<string, ElementType>;

type TSelectProps<TValue extends string> = {
  value: TMaybeNull<TValue>;
  onChange: (value: TValue) => void;
  isDisabled?: boolean;
  isLocked?: boolean;
  children: ReactNode;
};

const SelectRoot = <TValue extends string>({
  value,
  onChange,
  isDisabled = false,
  isLocked = false,
  children,
}: TSelectProps<TValue>) => (
  <BaseSelect.Root<TValue>
    value={value}
    onValueChange={(next) => {
      if (!isLocked && !isNull(next)) onChange(next);
    }}
    onOpenChange={(isOpening, eventDetails) => {
      if (isLocked && isOpening) eventDetails.cancel();
    }}
    disabled={isDisabled}
  >
    {children}
  </BaseSelect.Root>
);

export const Select: TCompoundComponent<typeof SelectRoot, typeof SelectParts> =
  Object.assign(SelectRoot, SelectParts);

'use client';

import { Toggle } from '@base-ui/react/toggle';
import {
  IconSoloControl,
  type TIconSoloControlProps,
} from '@platform/components/shared/icon-solo-control';
import type { Ref } from 'react';

type TIconSoloTogglePressed = {
  isPressed: boolean;
  onPressedChange: (isPressed: boolean) => void;
};

export type TIconSoloToggleProps = Omit<TIconSoloControlProps, 'control'> & {
  pressed: TIconSoloTogglePressed;
  ref?: Ref<HTMLButtonElement>;
};

export const IconSoloToggle = ({
  pressed: { isPressed, onPressedChange },
  ref,
  ...control
}: TIconSoloToggleProps) => (
  <IconSoloControl
    {...control}
    control={
      <Toggle ref={ref} pressed={isPressed} onPressedChange={onPressedChange} />
    }
  />
);

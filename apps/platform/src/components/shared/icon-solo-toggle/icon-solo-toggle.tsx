'use client';

import { Toggle } from '@base-ui/react/toggle';
import {
  IconSoloControl,
  type TIconSoloControlProps,
} from '@platform/components/shared/icon-solo-control';
import type { Ref } from 'react';

export type TIconSoloToggleProps = Omit<TIconSoloControlProps, 'control'> & {
  isPressed: boolean;
  onPressedChange: (isPressed: boolean) => void;
  ref?: Ref<HTMLButtonElement>;
};

export const IconSoloToggle = ({
  isPressed,
  onPressedChange,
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

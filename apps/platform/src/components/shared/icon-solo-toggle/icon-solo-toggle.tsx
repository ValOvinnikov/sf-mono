'use client';

import { Toggle } from '@base-ui/react/toggle';
import {
  IconSoloControl,
  type TIconSoloControlProps,
} from '@platform/components/shared/icon-solo-control';

export type TIconSoloToggleProps = Omit<TIconSoloControlProps, 'control'> & {
  isPressed: boolean;
  onPressedChange: (isPressed: boolean) => void;
};

export const IconSoloToggle = ({
  isPressed,
  onPressedChange,
  ...control
}: TIconSoloToggleProps) => (
  <IconSoloControl
    {...control}
    control={<Toggle pressed={isPressed} onPressedChange={onPressedChange} />}
  />
);

'use client';

import { Button } from '@base-ui/react/button';
import {
  IconSoloControl,
  type TIconSoloControlProps,
} from '@platform/components/shared/icon-solo-control';
import type { Ref } from 'react';

type TIconSoloButtonDisclosure = { isExpanded: boolean; controls: string };

export type TIconSoloButtonProps = Omit<TIconSoloControlProps, 'control'> & {
  disclosure?: TIconSoloButtonDisclosure;
  onClick: () => void;
  isDisabled?: boolean;
  ref?: Ref<HTMLButtonElement>;
};

export const IconSoloButton = ({
  disclosure,
  onClick,
  isDisabled,
  ref,
  ...control
}: TIconSoloButtonProps) => (
  <IconSoloControl
    {...control}
    control={
      <Button
        ref={ref}
        aria-expanded={disclosure?.isExpanded}
        aria-controls={disclosure?.controls}
        onClick={onClick}
        disabled={isDisabled}
      />
    }
  />
);

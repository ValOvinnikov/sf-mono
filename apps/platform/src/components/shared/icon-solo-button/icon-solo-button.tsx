'use client';

import { Button } from '@base-ui/react/button';
import type { TRegisteredIconName } from '@platform/components/shared/icon';
import { IconSoloControl } from '@platform/components/shared/icon-solo-control';
import type { IWithClassName } from '@shinefold/config/types';
import type { Ref } from 'react';

type TIconSoloButtonTooltip = { label?: string; isEndAligned?: boolean };

export type TIconSoloButtonProps = IWithClassName & {
  ariaLabel: string;
  isExpanded?: boolean;
  ariaControls?: string;
  tooltip?: TIconSoloButtonTooltip;
  icon: TRegisteredIconName;
  onClick: () => void;
  isDisabled?: boolean;
  isCompact?: boolean;
  ref?: Ref<HTMLButtonElement>;
};

export const IconSoloButton = ({
  ariaLabel,
  isExpanded,
  ariaControls,
  tooltip: { label: tooltip = ariaLabel, isEndAligned } = {},
  onClick,
  isDisabled,
  ref,
  ...control
}: TIconSoloButtonProps) => (
  <IconSoloControl
    {...control}
    ariaLabel={ariaLabel}
    tooltip={tooltip}
    isTooltipEndAligned={isEndAligned}
    control={
      <Button
        ref={ref}
        aria-expanded={isExpanded}
        aria-controls={ariaControls}
        onClick={onClick}
        disabled={isDisabled}
      />
    }
  />
);

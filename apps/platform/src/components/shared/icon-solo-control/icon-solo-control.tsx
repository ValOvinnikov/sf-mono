'use client';

import { Button } from '@base-ui/react/button';
import { Toolbar } from '@base-ui/react/toolbar';
import {
  Icon,
  type TRegisteredIconName,
} from '@platform/components/shared/icon';
import { useToolbarTabStop } from '@platform/components/shared/toolbar-tab-stop';
import { Tooltip } from '@platform/components/shared/tooltip';
import {
  ICON_SIZE,
  ICON_SOLO_LOOK,
  ICON_STROKE_WIDTH,
  type TIconSoloLook,
} from '@platform/constants/icon';
import type { IWithClassName } from '@shinefold/config/types';
import type { ReactElement } from 'react';

import { iconSoloControlVariants } from './icon-solo-control-variants';

type TIconSoloTooltip = { label?: string; isEndAligned?: boolean };

export type TIconSoloControlProps = {
  control: ReactElement;
  ariaLabel: string;
  tooltip?: TIconSoloTooltip;
  icon: TRegisteredIconName;
  look?: TIconSoloLook;
} & IWithClassName;

export const IconSoloControl = ({
  control,
  ariaLabel,
  tooltip: { label: tooltip = ariaLabel, isEndAligned } = {},
  icon,
  look,
  className,
}: TIconSoloControlProps) => {
  const stop = useToolbarTabStop(ariaLabel);
  const Trigger = stop ? Toolbar.Button : Button;

  return (
    <Tooltip
      label={tooltip}
      align={isEndAligned ? 'end' : undefined}
      trigger={
        <Trigger
          render={control}
          aria-label={ariaLabel}
          className={iconSoloControlVariants({
            look: stop ? ICON_SOLO_LOOK.BAR : look,
            class: className,
          })}
          {...stop}
        >
          <Icon
            name={icon}
            size={ICON_SIZE.MD}
            strokeWidth={ICON_STROKE_WIDTH.CONTROL}
          />
        </Trigger>
      }
    />
  );
};

import { AlertDialog } from '@base-ui/react/alert-dialog';
import { Button } from '@platform/components/shared/button';
import type { TButtonVariants } from '@platform/components/shared/button/button-variants';
import { useConfirmDialogContext } from '@platform/components/shared/confirm-dialog/confirm-dialog-context';
import {
  Icon,
  type TRegisteredIconName,
} from '@platform/components/shared/icon';
import { Text } from '@platform/components/shared/text';
import { useId, type ReactNode } from 'react';

export type TConfirmDialogTriggerProps = {
  children?: ReactNode;
  variant?: TButtonVariants['variant'];
  disabledReason?: string;
  isDisabled?: boolean;
  size?: TButtonVariants['size'];
  focusGround?: TButtonVariants['focusGround'];
  ariaLabel?: string;
  icon?: TRegisteredIconName;
};

export const ConfirmDialogTrigger = ({
  children,
  variant,
  disabledReason,
  isDisabled = false,
  size,
  focusGround,
  ariaLabel,
  icon,
}: TConfirmDialogTriggerProps) => {
  const { tone } = useConfirmDialogContext();
  const disabledReasonId = useId();
  const hasDisabledReason = Boolean(disabledReason);

  return (
    <>
      <AlertDialog.Trigger
        render={
          <Button
            type="button"
            variant={variant ?? tone}
            size={size}
            focusGround={focusGround}
            aria-label={ariaLabel}
            title={icon ? ariaLabel : undefined}
            isAriaDisabled={isDisabled || hasDisabledReason}
            aria-describedby={hasDisabledReason ? disabledReasonId : undefined}
          />
        }
      >
        {icon ? <Icon name={icon} /> : children}
      </AlertDialog.Trigger>
      {hasDisabledReason && (
        <Text id={disabledReasonId} variant="meta">
          {disabledReason}
        </Text>
      )}
    </>
  );
};

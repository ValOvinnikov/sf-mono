import { Button } from '@platform/components/shared/button';
import { BUTTON_VARIANT } from '@platform/constants/button';

export type TDialogActionsProps = {
  cancelLabel: string;
  submitLabel: string;
  pendingLabel: string;
  isPending: boolean;
  isSubmitDisabled: boolean;
  onCancel: () => void;
  onSubmit: () => void;
};

export const DialogActions = ({
  cancelLabel,
  submitLabel,
  pendingLabel,
  isPending,
  isSubmitDisabled,
  onCancel,
  onSubmit,
}: TDialogActionsProps) => (
  <>
    <Button
      variant={BUTTON_VARIANT.SECONDARY}
      isDisabled={isPending}
      onClick={onCancel}
    >
      {cancelLabel}
    </Button>
    <Button
      variant={BUTTON_VARIANT.PRIMARY}
      isDisabled={isSubmitDisabled}
      isPending={isPending}
      pendingLabel={pendingLabel}
      onClick={onSubmit}
    >
      {submitLabel}
    </Button>
  </>
);

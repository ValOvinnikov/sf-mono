import {
  CONTROL_MODE,
  type TControlMode,
} from '@platform/constants/control-mode';

// @portabletext/editor drops role and aria-multiline entirely when readOnly; restore the role so a non-editable editor still announces as a text field instead of a nameless generic node.
export const toNonEditableFieldProps = (mode: TControlMode) => {
  if (mode === CONTROL_MODE.EDITABLE) return {};

  return {
    role: 'textbox',
    ...(mode === CONTROL_MODE.DISABLED
      ? { 'aria-disabled': true }
      : { 'aria-readonly': true, tabIndex: 0 }),
  };
};

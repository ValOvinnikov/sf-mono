import { FORM_FIELD_SLOT } from '@platform/constants/form-field';

// Base UI keeps a hidden native input beside its checkbox, radio and select buttons.
export const FIELD_ENTRY =
  ':is(input:not([type="hidden"]), textarea, [contenteditable="true"]):not([tabindex="-1"], [aria-hidden="true"])';

export const focusFieldEntry = (inside: Element) =>
  inside
    .closest(`[data-slot="${FORM_FIELD_SLOT}"]`)
    ?.querySelector<HTMLElement>(FIELD_ENTRY)
    ?.focus();

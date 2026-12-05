export const PORTABLE_TEXT_FIELD_TYPE = {
  STRING: 'string',
  NUMBER: 'number',
  BOOLEAN: 'boolean',
  OBJECT: 'object',
  ARRAY: 'array',
} as const;

export const PORTABLE_TEXT_EVENT = {
  DELETE: 'delete',
  DESERIALIZATION_SUCCESS: 'deserialization.success',
} as const;

export const EDITABLE_ROOT_SELECTOR = '[contenteditable="true"]';

// The full long-form row of controls, gaps and padding needs about 520px at the 28px desktop toggle size.
export const TOOLBAR_FULL_ROW_MIN_WIDTH = 540;

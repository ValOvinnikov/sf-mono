import { CONTENT_DOCUMENT_REFUSAL } from '@platform/constants/content-list';
import type { TValueOf } from '@shinefold/config/utils';

export const MODULE_PICKER_REFUSAL = {
  ...CONTENT_DOCUMENT_REFUSAL,
  LOCKED: 'LOCKED',
} as const;

export type TModulePickerRefusal = TValueOf<typeof MODULE_PICKER_REFUSAL>;

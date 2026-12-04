import type { TGuideSwitchField } from '@platform/constants/guide';
import { LANDING_SECTION_SETTINGS } from '@shinefold/config/content-model/fields';
import type { TContentDocument } from '@shinefold/config/types';
import { isBoolean } from 'remeda';

export const guideSettingValue = (
  document: TContentDocument,
  field: TGuideSwitchField,
): boolean => {
  const value = document[field];
  if (isBoolean(value)) return value;

  return (
    LANDING_SECTION_SETTINGS.find((setting) => setting.field === field)
      ?.initialValue ?? false
  );
};

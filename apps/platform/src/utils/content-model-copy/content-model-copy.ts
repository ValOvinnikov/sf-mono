import type { TFieldGroup } from '@shinefold/config/constants';

const FIELDS_SEGMENT = 'fields';

export const contentFieldCopyKey = (ownerKey: string, fieldName: string) =>
  `${ownerKey}.${FIELDS_SEGMENT}.${fieldName}`;

export const contentModelCopy = {
  typeTitle: (typeName: string) => `${typeName}.title`,
  fieldset: (typeName: string, fieldset: string) =>
    `${typeName}.fieldsets.${fieldset}`,
  label: (copyKey: string) => `${copyKey}.label`,
  help: (copyKey: string) => `${copyKey}.help`,
  option: (copyKey: string, value: string) => `${copyKey}.options.${value}`,
  problem: (copyKey: string, code: string) => `${copyKey}.problems.${code}`,
  rule: (code: string) => `rules.${code}`,
  group: (group: TFieldGroup) => `groups.${group}`,
};

import type { TFieldGroup } from '@shinefold/config/constants';
import type { TContentRuleParams } from '@shinefold/config/content-model';
import type { TReasonValues } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';
import { isNumber, pickBy } from 'remeda';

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

export const toRuleMessageValues = (
  params: TContentRuleParams,
): TReasonValues =>
  pickBy(
    params,
    (value): value is string | number => isString(value) || isNumber(value),
  );

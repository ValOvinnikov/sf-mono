import type { TMaybeUndefined } from '@shinefold/config/types';

import type { TFieldCondition, TFieldScope } from './content-model-context';

const isConditionMet = (
  condition: TMaybeUndefined<TFieldCondition>,
  scope: TFieldScope,
): boolean => condition === true || (condition?.(scope) ?? false);

export const isFieldHidden = (
  { isHidden }: { isHidden?: TFieldCondition },
  scope: TFieldScope,
): boolean => isConditionMet(isHidden, scope);

export const isFieldReadOnly = (
  { isReadOnly }: { isReadOnly?: TFieldCondition },
  scope: TFieldScope,
): boolean => isConditionMet(isReadOnly, scope);

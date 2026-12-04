import {
  contentModelCopy,
  toRuleMessageValues,
} from '@platform/utils/content-model-copy/content-model-copy';
import { RULE_LEVEL } from '@shinefold/config/constants';
import type { TContentProblem } from '@shinefold/config/content-model';
import type { TMaybeUndefined, TReasonValues } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

import type { TContentFieldState } from './use-content-field';

export type TContentFieldCopy = {
  label: string;
  isLabelHidden?: boolean;
  isHintHidden?: boolean;
  hint: TMaybeUndefined<string>;
  error: TMaybeUndefined<string>;
  warning: TMaybeUndefined<string>;
  optionName: (value: string) => string;
};

export const contentRuleMessage = (
  t: ReturnType<typeof useTranslations<'contentModel'>>,
  copyKey: string,
  code: string,
  values: TReasonValues,
): string => {
  const problemKey = contentModelCopy.problem(copyKey, code);

  return t(
    t.has(problemKey) ? problemKey : contentModelCopy.rule(code),
    values,
  );
};

export const contentProblemMessage = (
  t: ReturnType<typeof useTranslations<'contentModel'>>,
  copyKey: string,
  { code, params }: TContentProblem,
): string => contentRuleMessage(t, copyKey, code, toRuleMessageValues(params));

export const useContentFieldCopy = (
  state: TMaybeUndefined<TContentFieldState>,
): TMaybeUndefined<TContentFieldCopy> => {
  const t = useTranslations('contentModel');

  if (!state) {
    return undefined;
  }

  const {
    at: { copyKey },
    problem,
  } = state;
  const helpKey = contentModelCopy.help(copyKey);
  const message = problem && contentProblemMessage(t, copyKey, problem);
  const isWarning = problem?.level === RULE_LEVEL.WARNING;

  return {
    label: t(contentModelCopy.label(copyKey)),
    hint: t.has(helpKey) ? t(helpKey) : undefined,
    error: isWarning ? undefined : message,
    warning: isWarning ? message : undefined,
    optionName: (value) => t(contentModelCopy.option(copyKey, value)),
  };
};

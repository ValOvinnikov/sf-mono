import {
  contentModelCopy,
  toRuleMessageValues,
} from '@platform/utils/content-model-copy/content-model-copy';
import { contentTypeNames } from '@platform/utils/untitled-content-title/untitled-content-title';
import { isLocaleIsoCode, RULE_LEVEL } from '@shinefold/config/constants';
import type {
  TContentProblem,
  TContentRuleParams,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined, TReasonValues } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';
import { useFormatter, useTranslations } from 'next-intl';

import { useContentDocumentForm } from './content-document-form-provider';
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
  { code, level, params }: TContentProblem,
  names: TReasonValues = {},
): string =>
  contentRuleMessage(t, copyKey, code, {
    ...toRuleMessageValues(params),
    level,
    ...names,
  });

const readLanguages = ({ languages }: TContentRuleParams) =>
  (Array.isArray(languages) ? languages : []).filter(isLocaleIsoCode);

export const useContentProblemMessage = () => {
  const t = useTranslations('contentModel');
  const tLanguage = useTranslations('languageNames');
  const tPlan = useTranslations('planNames');
  const format = useFormatter();

  return (
    copyKey: string,
    problem: TContentProblem,
    typeName: string,
  ): string => {
    const { language, moduleType, modulePack, kind } = problem.params;
    const labelKey = contentModelCopy.label(copyKey);
    const kindKey = isString(kind) && contentModelCopy.option(copyKey, kind);

    return contentProblemMessage(t, copyKey, problem, {
      ...contentTypeNames(t, typeName),
      ...(t.has(labelKey) && { field: t(labelKey) }),
      ...(kindKey && t.has(kindKey) && { kind: t(kindKey) }),
      ...(isString(language) &&
        isLocaleIsoCode(language) && { language: tLanguage(language) }),
      ...(isString(moduleType) && {
        module: t(contentModelCopy.typeTitle(moduleType)),
      }),
      ...(isString(modulePack) &&
        tPlan.has(modulePack) && { plan: tPlan(modulePack) }),
      languages: format.list(
        readLanguages(problem.params).map((code) => tLanguage(code)),
      ),
    });
  };
};

export const useContentFieldCopy = (
  state: TMaybeUndefined<TContentFieldState>,
): TMaybeUndefined<TContentFieldCopy> => {
  const t = useTranslations('contentModel');
  const problemMessage = useContentProblemMessage();
  const { document } = useContentDocumentForm();

  if (!state) {
    return undefined;
  }

  const {
    at: { copyKey },
    problem,
  } = state;
  const helpKey = contentModelCopy.help(copyKey);
  const message = problem && problemMessage(copyKey, problem, document._type);
  const isWarning = problem?.level === RULE_LEVEL.WARNING;

  return {
    label: t(contentModelCopy.label(copyKey)),
    hint: t.has(helpKey) ? t(helpKey) : undefined,
    error: isWarning ? undefined : message,
    warning: isWarning ? message : undefined,
    optionName: (value) => t(contentModelCopy.option(copyKey, value)),
  };
};

import { isMemberSegment } from '@platform/utils/content-path/content-path';
import { readContentValueAt } from '@platform/utils/content-value-at/content-value-at';
import {
  CONTENT_RULE,
  isLocaleIsoCode,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import {
  readObject,
  type TContentProblem,
  type TContentValue,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';
import { isDefined } from 'remeda';

const LOCALIZED_ENTRY_VALUE = 'value';

const entryLanguageAt = (
  document: TContentValue,
  { path }: TContentProblem,
  index: number,
): TMaybeUndefined<TLocaleIsoCode> => {
  const segment = path[index];
  if (!segment || !isMemberSegment(segment)) return undefined;
  if (path[index + 1] !== LOCALIZED_ENTRY_VALUE) return undefined;
  const { language } = readObject(
    readContentValueAt(document, path.slice(0, index + 1)),
  );

  return isString(language) && isLocaleIsoCode(language) ? language : undefined;
};

export const contentProblemLanguage = (
  document: TContentValue,
  problem: TContentProblem,
  defaultLanguage: TLocaleIsoCode,
): TMaybeUndefined<TLocaleIsoCode> => {
  if (problem.code === CONTENT_RULE.DEFAULT_LANGUAGE_FILLED) {
    return defaultLanguage;
  }

  return problem.path
    .map((_, index) => entryLanguageAt(document, problem, index))
    .findLast(isDefined);
};

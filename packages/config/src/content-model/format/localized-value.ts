import { portableTextToPlainText } from '@shinefold/config/voice/portable-text-to-plain-text';
import {
  hasLength,
  isPlainObject,
  isString,
} from '@shinefold/utils/primitives';

import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TMaybeUndefined, TNullable } from '@shinefold/config/types';

import type { TContentValue } from './content-model-context';
import { readObject } from './content-problem';
import { readTextBlocks } from './text-blocks';

export const LOCALIZED_ENTRY_VALUE_FIELD = 'value';

type TLocalizedEntry<TValue> = { language?: string; value?: TValue };

export const getLocalizedValue = <TValue>(
  entries: TNullable<readonly TLocalizedEntry<TValue>[]>,
  language: TLocaleIsoCode,
): TMaybeUndefined<TValue> =>
  entries?.find((entry) => entry.language === language)?.value;

export const readLocalizedEntries = (
  value: unknown,
): readonly TContentValue[] =>
  Array.isArray(value) ? value.filter(isPlainObject) : [];

const isFilledString = (value: unknown): value is string =>
  isString(value) && hasLength(value.trim());

export const readLocalizedValue = (
  value: unknown,
  language: TLocaleIsoCode,
): unknown =>
  readLocalizedEntries(value).find((entry) => entry.language === language)
    ?.value;

const isSetReference = (value: unknown): boolean =>
  isFilledString(readObject(value)._ref);

const isPresent = (value: unknown): boolean =>
  Array.isArray(value)
    ? hasLength(value)
    : isFilledString(value) || isSetReference(value);

export const hasLocalizedValue = (
  value: unknown,
  language: TLocaleIsoCode,
): boolean => isPresent(readLocalizedValue(value, language));

export const readLocalizedStrings = (value: unknown): readonly string[] =>
  readLocalizedEntries(value)
    .map((entry) => entry.value)
    .filter(isFilledString);

export const readLocalizedString = (
  value: unknown,
  language: TLocaleIsoCode,
): TMaybeUndefined<string> => {
  const text = readLocalizedValue(value, language);

  return isFilledString(text) ? text : undefined;
};

export const readLocalizedBlockText = (
  value: unknown,
  language: TLocaleIsoCode,
): TMaybeUndefined<string> => {
  const blocks = readLocalizedValue(value, language);
  const text = portableTextToPlainText(readTextBlocks(blocks));

  return hasLength(text) ? text : undefined;
};

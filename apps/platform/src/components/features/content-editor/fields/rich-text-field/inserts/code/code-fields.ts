import {
  CODE_LANGUAGE,
  type TCodeLanguage,
} from '@platform/constants/code-language';
import type { TLooseTranslator } from '@platform/utils/loose-translator/loose-translator';
import type { PortableTextObject } from '@portabletext/editor';
import type { Code } from '@shinefold/config/content-model/generated/content-types';
import { isOneOf, isString } from '@shinefold/utils/primitives';
import * as R from 'remeda';

export const CODE_LANGUAGES: readonly TCodeLanguage[] = R.values(CODE_LANGUAGE);

const readString = (value: unknown) => (isString(value) ? value : undefined);

const isLineList = (value: unknown): value is number[] =>
  Array.isArray(value) && value.every((line) => Number.isInteger(line));

export const readCodeFields = (
  member: PortableTextObject,
): Omit<Code, '_type'> => ({
  language: readString(member.language),
  filename: readString(member.filename),
  code: readString(member.code),
  highlightedLines: isLineList(member.highlightedLines)
    ? member.highlightedLines
    : undefined,
});

export const codeLanguageName = (language: string, t: TLooseTranslator) =>
  isOneOf(CODE_LANGUAGES, language)
    ? t(`code.languages.${language}`)
    : language;

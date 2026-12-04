import { readText } from '@platform/components/features/content-editor/content-document-form/field-kinds/stored-text';
import {
  CODE_LANGUAGE,
  type TCodeLanguage,
} from '@platform/constants/code-language';
import type { TLooseTranslator } from '@platform/utils/loose-translator/loose-translator';
import type { PortableTextObject } from '@portabletext/editor';
import { isOneOf } from '@shinefold/utils/primitives';
import * as R from 'remeda';

export const CODE_LANGUAGES: readonly TCodeLanguage[] = R.values(CODE_LANGUAGE);

const isLineList = (value: unknown): value is number[] =>
  Array.isArray(value) && value.every((line) => Number.isInteger(line));

export const readCodeFields = (member: PortableTextObject) => ({
  language: readText(member.language),
  filename: readText(member.filename),
  code: readText(member.code),
  highlightedLines: isLineList(member.highlightedLines)
    ? member.highlightedLines
    : [],
});

export const codeLanguageName = (language: string, t: TLooseTranslator) =>
  isOneOf(CODE_LANGUAGES, language)
    ? t(`code.languages.${language}`)
    : language;

import { readText } from '@platform/components/features/content-editor/content-document-form/field-kinds/stored-text';
import {
  CODE_FILENAME_FIELD,
  CODE_HIGHLIGHTED_LINES_FIELD,
  CODE_LANGUAGE,
  CODE_LANGUAGE_FIELD,
  CODE_TEXT_FIELD,
  type TCodeLanguage,
} from '@platform/constants/code-language';
import {
  contentFieldCopyKey,
  contentModelCopy,
} from '@platform/utils/content-model-copy/content-model-copy';
import type { TLooseTranslator } from '@platform/utils/loose-translator/loose-translator';
import type { PortableTextObject } from '@portabletext/editor';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import { isOneOf } from '@shinefold/utils/primitives';
import * as R from 'remeda';

export const CODE_LANGUAGE_COPY_KEY = contentFieldCopyKey(
  PORTABLE_TEXT_BLOCK_TYPE.CODE,
  CODE_LANGUAGE_FIELD,
);

export const CODE_HIGHLIGHTED_LINES_COPY_KEY = contentFieldCopyKey(
  PORTABLE_TEXT_BLOCK_TYPE.CODE,
  CODE_HIGHLIGHTED_LINES_FIELD,
);

export const CODE_LANGUAGES: readonly TCodeLanguage[] = R.values(CODE_LANGUAGE);

const isLineList = (value: unknown): value is number[] =>
  Array.isArray(value) && value.every((line) => Number.isInteger(line));

export const readCodeFields = (member: PortableTextObject) => ({
  language: readText(member[CODE_LANGUAGE_FIELD]),
  filename: readText(member[CODE_FILENAME_FIELD]),
  code: readText(member[CODE_TEXT_FIELD]),
  highlightedLines: isLineList(member[CODE_HIGHLIGHTED_LINES_FIELD])
    ? member[CODE_HIGHLIGHTED_LINES_FIELD]
    : [],
});

export const codeLanguageName = (language: string, tModel: TLooseTranslator) =>
  isOneOf(CODE_LANGUAGES, language)
    ? tModel(contentModelCopy.option(CODE_LANGUAGE_COPY_KEY, language))
    : language;

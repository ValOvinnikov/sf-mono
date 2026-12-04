import type { TRichTextInsert } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { ICONS } from '@shinefold/config';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import type { Code } from '@shinefold/config/content-model/generated/content-types';
import { hasLength } from '@shinefold/utils/primitives';

import { codeLanguageName, readCodeFields } from './code-fields';
import { CodeForm } from './components/code-form/code-form';

const { CODE } = PORTABLE_TEXT_BLOCK_TYPE;

const firstLineOf = (code = '') =>
  code
    .split('\n')
    .map((line) => line.trim())
    .find((line) => hasLength(line)) ?? '';

export const codeInsert = {
  type: CODE,
  icon: ICONS.CODE,
  build: (): Code => ({ _type: CODE }),
  summary: (member, t) => {
    const { language, filename, code } = readCodeFields(member);
    const languageName = language && codeLanguageName(language, t);

    if (hasLength(filename) && hasLength(languageName)) {
      return t('code.summary', { filename, language: languageName });
    }

    return filename || languageName || firstLineOf(code);
  },
  Form: CodeForm,
} satisfies TRichTextInsert;

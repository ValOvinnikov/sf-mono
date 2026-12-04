import { faker } from '@faker-js/faker';
import { CODE_LANGUAGE } from '@platform/constants/code-language';
import messages from '@platform/i18n/messages/en.json';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';

import { codeInsert } from './code-insert';

faker.seed(8439);

const languageCopy = messages.contentEditor.richText.code.languages;
const tRichText = makeEnTranslator('contentEditor.richText');
const MOCK_FILENAME = faker.system.fileName();
const MOCK_FIRST_LINE = faker.lorem.words(3);
const MOCK_UNNAMED_LANGUAGE = faker.lorem.word();
const MOCK_CODE = `\n  ${MOCK_FIRST_LINE}  \n${faker.lorem.words(2)}`;

const mockCode = (fields: Record<string, unknown> = {}) => ({
  _type: PORTABLE_TEXT_BLOCK_TYPE.CODE,
  _key: faker.string.alphanumeric(8),
  ...fields,
});

describe('codeInsert', () => {
  it('builds a code block with nothing filled in', () => {
    expect(codeInsert.build()).toEqual({
      _type: PORTABLE_TEXT_BLOCK_TYPE.CODE,
    });
  });

  it.each([
    [
      'its filename and language',
      {
        filename: MOCK_FILENAME,
        language: CODE_LANGUAGE.TYPESCRIPT,
        code: MOCK_CODE,
      },
      tRichText('code.summary', {
        filename: MOCK_FILENAME,
        language: languageCopy.typescript,
      }),
    ],
    [
      'its filename alone',
      { filename: MOCK_FILENAME, code: MOCK_CODE },
      MOCK_FILENAME,
    ],
    [
      'its language alone',
      { language: CODE_LANGUAGE.TEXT, code: MOCK_CODE },
      languageCopy.text,
    ],
    [
      'a language the platform does not name as stored',
      { language: MOCK_UNNAMED_LANGUAGE },
      MOCK_UNNAMED_LANGUAGE,
    ],
    ['its first line of code', { code: MOCK_CODE }, MOCK_FIRST_LINE],
    ['nothing when it is empty', {}, ''],
  ])('sums itself up by %s', (_, fields, summary) => {
    expect(codeInsert.summary(mockCode(fields), tRichText)).toBe(summary);
  });
});

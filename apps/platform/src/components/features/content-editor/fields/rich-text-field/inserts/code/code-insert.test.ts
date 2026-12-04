import { faker } from '@faker-js/faker';
import { CODE_LANGUAGE } from '@platform/constants/code-language';
import messages from '@platform/i18n/messages/en.json';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { mockBlockObject } from '@platform/testing/portable-text-editor/fixtures';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';

import { codeInsert } from './code-insert';

faker.seed(8439);

const languageCopy = messages.contentEditor.richText.code.languages;
const tRichText = makeEnTranslator('contentEditor.richText');
const namedSummary = (filename: string, language: string) =>
  tRichText('code.summary', { filename, language });
const MOCK_FILENAME = faker.system.fileName();
const MOCK_FIRST_LINE = faker.lorem.words(3);
const MOCK_UNNAMED_LANGUAGE = faker.lorem.word();
const MOCK_CODE = `\n  ${MOCK_FIRST_LINE}  \n${faker.lorem.words(2)}`;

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
      namedSummary(MOCK_FILENAME, languageCopy.typescript),
    ],
    [
      'its first line of code without a filename',
      { language: CODE_LANGUAGE.TEXT, code: MOCK_CODE },
      MOCK_FIRST_LINE,
    ],
    [
      'its first line of code without a language',
      { filename: MOCK_FILENAME, code: MOCK_CODE },
      MOCK_FIRST_LINE,
    ],
    [
      'the stored name of a language the platform does not name',
      { filename: MOCK_FILENAME, language: MOCK_UNNAMED_LANGUAGE },
      namedSummary(MOCK_FILENAME, MOCK_UNNAMED_LANGUAGE),
    ],
    ['its first line of code', { code: MOCK_CODE }, MOCK_FIRST_LINE],
    ['nothing when it is empty', {}, ''],
  ])('sums itself up by %s', (_, fields, summary) => {
    expect(
      codeInsert.summary(
        mockBlockObject(PORTABLE_TEXT_BLOCK_TYPE.CODE, fields),
        tRichText,
      ),
    ).toBe(summary);
  });
});

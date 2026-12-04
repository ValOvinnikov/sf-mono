import { faker } from '@faker-js/faker';
import { richTextInsertCopyKey } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import {
  CODE_FILENAME_FIELD,
  CODE_HIGHLIGHTED_LINES_FIELD,
  CODE_LANGUAGE,
  CODE_LANGUAGE_FIELD,
  CODE_TEXT_FIELD,
} from '@platform/constants/code-language';
import { POST_FIELD } from '@platform/constants/post-editor';
import messages from '@platform/i18n/messages/en.json';
import { resolveRichTextLinksAction } from '@platform/server/content/resolve-rich-text-links-action';
import { DocumentProbe } from '@platform/testing/content-editor/document-probe';
import { renderPostContent } from '@platform/testing/content-editor/render-post-content';
import { screen, waitFor } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import {
  mockBlockObject,
  mockTextBlock,
} from '@platform/testing/portable-text-editor/fixtures';
import {
  MOCK_HIGHLIGHTED_LINES,
  MOCK_HIGHLIGHTED_LINES_ENTRY,
} from '@platform/testing/portable-text-editor/highlighted-lines-fixtures';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import userEvent from '@testing-library/user-event';

import { codeInsert } from './code-insert';

faker.seed(8439);

const insertCopy = messages.contentEditor.richText.insert;
const codeCopy = insertCopy.kinds.code;
const fieldsCopy = messages.contentModel.code.fields;
const languageCopy = fieldsCopy.language.options;
const tInsert = makeEnTranslator('contentEditor.richText.insert');
const tModel = makeEnTranslator('contentModel');
const namedSummary = (filename: string, language: string) =>
  tInsert(richTextInsertCopyKey.summary(PORTABLE_TEXT_BLOCK_TYPE.CODE), {
    filename,
    language,
  });
const MOCK_FILENAME = faker.system.fileName();
const MOCK_FIRST_LINE = faker.lorem.words(3);
const MOCK_UNNAMED_LANGUAGE = faker.lorem.word();
const MOCK_CODE = `\n  ${MOCK_FIRST_LINE}  \n${faker.lorem.words(2)}`;
const MOCK_PARAGRAPH = faker.lorem.words(4);
const LANGUAGE_NAME = { name: fieldsCopy.language.label };
const LINES_NAME = { name: fieldsCopy.highlightedLines.label };

vi.mock('@platform/server/content/resolve-rich-text-links-action');

const mockCode = (fields: Record<string, unknown> = {}) =>
  mockBlockObject(PORTABLE_TEXT_BLOCK_TYPE.CODE, fields);

describe('codeInsert', () => {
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
    expect(codeInsert.summary(mockCode(fields), tInsert, tModel)).toBe(summary);
  });
});

describe('the code block insert', () => {
  const onDocument = vi.fn<(document: TContentDocument) => void>();
  const storedCode = () => {
    const content = onDocument.mock.lastCall?.[0][POST_FIELD.CONTENT];

    return Array.isArray(content) ? content.at(-1) : undefined;
  };
  let content: readonly unknown[];
  let language: HTMLElement;
  let lines: HTMLElement;

  const openCode = async (code: unknown) => {
    content = [mockTextBlock({ text: MOCK_PARAGRAPH }), code];
    renderPostContent(content, <DocumentProbe onDocument={onDocument} />);
    const edit = await screen.findByRole('button', { name: insertCopy.edit });
    await userEvent.click(edit);
    language = await screen.findByRole('combobox', LANGUAGE_NAME);
    lines = screen.getByRole('textbox', LINES_NAME);
  };

  beforeEach(() => {
    onDocument.mockClear();
    vi.mocked(resolveRichTextLinksAction).mockResolvedValue({
      isLoaded: true,
      links: [],
    });
  });

  describe('with a code block written in the Studio, once opened', () => {
    let filename: HTMLElement;

    beforeEach(async () => {
      await openCode(
        mockCode({
          [CODE_LANGUAGE_FIELD]: CODE_LANGUAGE.TYPESCRIPT,
          [CODE_FILENAME_FIELD]: MOCK_FILENAME,
          [CODE_TEXT_FIELD]: MOCK_CODE,
          [CODE_HIGHLIGHTED_LINES_FIELD]: MOCK_HIGHLIGHTED_LINES,
        }),
      );
      filename = screen.getByRole('textbox', {
        name: fieldsCopy.filename.label,
      });
    });

    it('shows its four values and moves focus to Language', async () => {
      const code = screen.getByRole('textbox', {
        name: fieldsCopy.code.label,
      });

      expect(language).toHaveTextContent(languageCopy.typescript);
      expect(filename).toHaveValue(MOCK_FILENAME);
      expect(code).toHaveValue(MOCK_CODE);
      expect(lines).toHaveValue(MOCK_HIGHLIGHTED_LINES_ENTRY);
      await waitFor(() => {
        expect(language).toHaveFocus();
      });
    });

    it('keeps the block unchanged while it is left untouched', () => {
      const document = onDocument.mock.lastCall?.[0];

      expect(document?.[POST_FIELD.CONTENT]).toEqual(content);
    });

    it('saves the language picked by name', async () => {
      await userEvent.click(language);
      const go = await screen.findByRole('option', {
        name: languageCopy.golang,
      });
      await userEvent.click(go);

      await waitFor(() => {
        expect(storedCode()).toMatchObject({
          [CODE_LANGUAGE_FIELD]: CODE_LANGUAGE.GOLANG,
        });
      });
    });

    it('sums itself up by its first line once its filename is cleared', async () => {
      await userEvent.clear(filename);
      const summary = await screen.findByRole('group', {
        name: `${codeCopy.name} ${MOCK_FIRST_LINE}`,
      });

      expect(summary).toBeInTheDocument();
    });
  });

  describe('with a new code block, once opened', () => {
    beforeEach(async () => {
      await openCode(mockCode());
    });

    it('shows plain text as its language', () => {
      expect(language).toHaveTextContent(languageCopy.text);
    });

    it('saves the line numbers of a readable entry', async () => {
      await userEvent.type(lines, MOCK_HIGHLIGHTED_LINES_ENTRY);

      await waitFor(() => {
        expect(storedCode()).toMatchObject({
          [CODE_HIGHLIGHTED_LINES_FIELD]: MOCK_HIGHLIGHTED_LINES,
        });
      });
    });
  });
});

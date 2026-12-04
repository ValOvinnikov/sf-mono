import { faker } from '@faker-js/faker';
import { ContentField } from '@platform/components/features/content-editor/content-document-form';
import { richTextInsertCopyKey } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import {
  CODE_FILENAME_FIELD,
  CODE_LANGUAGE,
  CODE_LANGUAGE_FIELD,
  CODE_TEXT_FIELD,
} from '@platform/constants/code-language';
import { MEDIA_QUERY } from '@platform/constants/media-query';
import { POST_FIELD } from '@platform/constants/post-editor';
import messages from '@platform/i18n/messages/en.json';
import { resolveRichTextLinksAction } from '@platform/server/content/resolve-rich-text-links-action';
import { mockPostDocument } from '@platform/testing/content-editor/fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen, waitFor, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { stubMatchingMediaQuery } from '@platform/testing/match-media';
import {
  mockBlockObject,
  mockTextBlock,
} from '@platform/testing/portable-text-editor/fixtures';
import { stubIsContentEditable } from '@platform/testing/portable-text-editor/stub-is-content-editable';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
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

await vi.hoisted(async () => {
  const { stubEditorGeometry } =
    await import('@platform/testing/portable-text-editor/stub-editor-geometry');
  stubEditorGeometry();
});

vi.mock('@platform/server/content/resolve-rich-text-links-action');

const setup = (content: readonly unknown[]) =>
  renderInContentDocumentForm(<ContentField path={[POST_FIELD.CONTENT]} />, {
    document: { ...mockPostDocument(), [POST_FIELD.CONTENT]: content },
  });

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
    expect(
      codeInsert.summary(
        mockBlockObject(PORTABLE_TEXT_BLOCK_TYPE.CODE, fields),
        tInsert,
        tModel,
      ),
    ).toBe(summary);
  });
});

describe('the code block insert', () => {
  beforeEach(() => {
    stubIsContentEditable();
    stubMatchingMediaQuery(MEDIA_QUERY.MD_UP);
    vi.mocked(resolveRichTextLinksAction).mockResolvedValue({
      isLoaded: true,
      links: [],
    });
  });

  describe('with a code block written in the Studio, once opened', () => {
    let form: HTMLElement;
    let filename: HTMLElement;

    beforeEach(async () => {
      setup([
        mockTextBlock({ text: MOCK_PARAGRAPH }),
        mockBlockObject(PORTABLE_TEXT_BLOCK_TYPE.CODE, {
          [CODE_LANGUAGE_FIELD]: CODE_LANGUAGE.TYPESCRIPT,
          [CODE_FILENAME_FIELD]: MOCK_FILENAME,
          [CODE_TEXT_FIELD]: MOCK_CODE,
        }),
      ]);
      const edit = await screen.findByRole('button', { name: insertCopy.edit });
      await userEvent.click(edit);
      form = await screen.findByRole('group', { name: codeCopy.name });
      filename = within(form).getByRole('textbox', {
        name: fieldsCopy.filename.label,
      });
    });

    it('shows its language and filename and moves focus to Language', async () => {
      const language = within(form).getByRole('combobox', {
        name: fieldsCopy.language.label,
      });

      expect(language).toHaveTextContent(languageCopy.typescript);
      expect(filename).toHaveValue(MOCK_FILENAME);
      await waitFor(() => {
        expect(language).toHaveFocus();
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
});

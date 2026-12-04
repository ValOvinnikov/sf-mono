import { faker } from '@faker-js/faker';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { CODE_LANGUAGE } from '@platform/constants/code-language';
import messages from '@platform/i18n/messages/en.json';
import { customRender, screen } from '@platform/testing/custom-render';
import { mockBlockObject } from '@platform/testing/portable-text-editor/fixtures';
import {
  MOCK_HIGHLIGHTED_LINES,
  MOCK_HIGHLIGHTED_LINES_ENTRY,
} from '@platform/testing/portable-text-editor/highlighted-lines-fixtures';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { CodeForm } from './code-form';

faker.seed(8439);

const codeCopy = messages.contentEditor.richText.code;
const MOCK_FILENAME = faker.system.fileName();
const MOCK_CODE = `if (ready) {\n\treturn  true;\n\n}\n`;
const onChange = vi.fn();

const mockCode = (fields: Record<string, unknown> = {}) =>
  mockBlockObject(PORTABLE_TEXT_BLOCK_TYPE.CODE, fields);

const setup = customRender(CodeForm, {
  member: mockCode(),
  path: [],
  firstFieldId: faker.string.alpha(8),
  onChange,
});

describe(`<${CodeForm.name}/>`, () => {
  let user: UserEvent;

  beforeEach(() => {
    onChange.mockClear();
    user = userEvent.setup();
  });

  it('opens a block written in the Studio with all four values', () => {
    setup({
      member: mockCode({
        language: CODE_LANGUAGE.TYPESCRIPT,
        filename: MOCK_FILENAME,
        code: MOCK_CODE,
        highlightedLines: MOCK_HIGHLIGHTED_LINES,
      }),
    });
    const language = screen.getByRole('combobox', {
      name: codeCopy.languageLabel,
    });
    const filename = screen.getByRole('textbox', {
      name: codeCopy.filenameLabel,
    });
    const code = screen.getByRole('textbox', { name: codeCopy.codeLabel });
    const lines = screen.getByRole('textbox', {
      name: codeCopy.highlightedLinesLabel,
    });

    expect(language).toHaveTextContent(codeCopy.languages.typescript);
    expect(filename).toHaveValue(MOCK_FILENAME);
    expect(code).toHaveValue(MOCK_CODE);
    expect(lines).toHaveValue(MOCK_HIGHLIGHTED_LINES_ENTRY);
  });

  it('unsets an emptied filename', async () => {
    setup({ member: mockCode({ filename: MOCK_FILENAME }) });
    const filename = screen.getByRole('textbox', {
      name: codeCopy.filenameLabel,
    });
    await user.clear(filename);

    expect(onChange).toHaveBeenLastCalledWith({ filename: undefined });
  });

  it('names an entry that is not line numbers as a problem and keeps the lines', async () => {
    setup({ member: mockCode({ highlightedLines: MOCK_HIGHLIGHTED_LINES }) });
    const lines = screen.getByRole('textbox', {
      name: codeCopy.highlightedLinesLabel,
    });
    await user.type(lines, faker.lorem.word());
    const problem = screen.getByText(codeCopy.highlightedLinesInvalid);

    expect(problem).toBeVisible();
    expect(lines).toHaveAttribute(ARIA_ATTRIBUTE.INVALID, String(true));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('shows the lines a block comes back with, as after an undo', () => {
    const props = {
      path: [],
      firstFieldId: faker.string.alpha(8),
      onChange,
    };
    const { rerender } = setup({
      member: mockCode({ highlightedLines: [MOCK_HIGHLIGHTED_LINES[0]] }),
    });
    rerender(
      <CodeForm
        {...props}
        member={mockCode({ highlightedLines: MOCK_HIGHLIGHTED_LINES })}
      />,
    );
    const lines = screen.getByRole('textbox', {
      name: codeCopy.highlightedLinesLabel,
    });

    expect(lines).toHaveValue(MOCK_HIGHLIGHTED_LINES_ENTRY);
  });

  describe('for a new block', () => {
    let language: HTMLElement;

    beforeEach(() => {
      setup();
      language = screen.getByRole('combobox', {
        name: codeCopy.languageLabel,
      });
    });

    it('shows plain text as its language', () => {
      expect(language).toHaveTextContent(codeCopy.languages.text);
    });

    it('writes the language picked by name', async () => {
      await user.click(language);
      const go = await screen.findByRole('option', {
        name: codeCopy.languages.golang,
      });
      await user.click(go);

      expect(onChange).toHaveBeenCalledWith({
        language: CODE_LANGUAGE.GOLANG,
      });
    });

    it('keeps the spaces, tabs and blank lines of pasted code', async () => {
      const code = screen.getByRole('textbox', { name: codeCopy.codeLabel });
      await user.click(code);
      await user.paste(MOCK_CODE);

      expect(onChange).toHaveBeenCalledWith({ code: MOCK_CODE });
    });

    it('writes the line numbers of a readable entry', async () => {
      const lines = screen.getByRole('textbox', {
        name: codeCopy.highlightedLinesLabel,
      });
      await user.type(lines, MOCK_HIGHLIGHTED_LINES_ENTRY);
      const problem = screen.queryByText(codeCopy.highlightedLinesInvalid);

      expect(onChange).toHaveBeenLastCalledWith({
        highlightedLines: MOCK_HIGHLIGHTED_LINES,
      });
      expect(problem).not.toBeInTheDocument();
    });
  });
});

import { faker } from '@faker-js/faker';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import {
  CODE_FILENAME_FIELD,
  CODE_HIGHLIGHTED_LINES_FIELD,
  CODE_LANGUAGE,
  CODE_LANGUAGE_FIELD,
  CODE_TEXT_FIELD,
} from '@platform/constants/code-language';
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

const fieldsCopy = messages.contentModel.code.fields;
const languageNames = fieldsCopy.language.options;
const unreadableLinesCopy =
  messages.contentEditor.richText.insert.kinds.code.unreadableLines;
const setField = vi.fn();
const renderField = vi.fn();

const mockCode = (fields: Record<string, unknown> = {}) =>
  mockBlockObject(PORTABLE_TEXT_BLOCK_TYPE.CODE, fields);

const defaultProps = {
  member: mockCode(),
  firstFieldId: faker.string.alpha(8),
  renderField,
  setField,
};

const setup = customRender(CodeForm, defaultProps);

describe(`<${CodeForm.name}/>`, () => {
  let user: UserEvent;

  beforeEach(() => {
    setField.mockClear();
    renderField.mockClear();
    user = userEvent.setup();
  });

  it('draws its filename and code as content fields', () => {
    setup();

    expect(renderField.mock.calls.map(([name]) => name)).toEqual([
      CODE_FILENAME_FIELD,
      CODE_TEXT_FIELD,
    ]);
  });

  it('opens a block written in the Studio with its language and lines', () => {
    setup({
      member: mockCode({
        language: CODE_LANGUAGE.TYPESCRIPT,
        highlightedLines: MOCK_HIGHLIGHTED_LINES,
      }),
    });
    const language = screen.getByRole('combobox', {
      name: fieldsCopy.language.label,
    });
    const lines = screen.getByRole('textbox', {
      name: fieldsCopy.highlightedLines.label,
    });

    expect(language).toHaveTextContent(languageNames.typescript);
    expect(lines).toHaveValue(MOCK_HIGHLIGHTED_LINES_ENTRY);
  });

  it('names an entry that is not line numbers as a problem and keeps the lines', async () => {
    setup({ member: mockCode({ highlightedLines: MOCK_HIGHLIGHTED_LINES }) });
    const lines = screen.getByRole('textbox', {
      name: fieldsCopy.highlightedLines.label,
    });
    await user.type(lines, faker.lorem.word());
    const problem = screen.getByText(unreadableLinesCopy);

    expect(problem).toBeVisible();
    expect(lines).toHaveAttribute(ARIA_ATTRIBUTE.INVALID, String(true));
    expect(setField).not.toHaveBeenCalled();
  });

  it('shows the lines a block comes back with, as after an undo', () => {
    const { rerender } = setup({
      member: mockCode({ highlightedLines: [MOCK_HIGHLIGHTED_LINES[0]] }),
    });
    rerender(
      <CodeForm
        {...defaultProps}
        member={mockCode({ highlightedLines: MOCK_HIGHLIGHTED_LINES })}
      />,
    );
    const lines = screen.getByRole('textbox', {
      name: fieldsCopy.highlightedLines.label,
    });

    expect(lines).toHaveValue(MOCK_HIGHLIGHTED_LINES_ENTRY);
  });

  describe('for a new block', () => {
    let language: HTMLElement;

    beforeEach(() => {
      setup();
      language = screen.getByRole('combobox', {
        name: fieldsCopy.language.label,
      });
    });

    it('shows plain text as its language', () => {
      expect(language).toHaveTextContent(languageNames.text);
    });

    it('writes the language picked by name', async () => {
      await user.click(language);
      const go = await screen.findByRole('option', {
        name: languageNames.golang,
      });
      await user.click(go);

      expect(setField).toHaveBeenCalledWith(
        CODE_LANGUAGE_FIELD,
        CODE_LANGUAGE.GOLANG,
      );
    });

    it('writes the line numbers of a readable entry', async () => {
      const lines = screen.getByRole('textbox', {
        name: fieldsCopy.highlightedLines.label,
      });
      await user.type(lines, MOCK_HIGHLIGHTED_LINES_ENTRY);
      const problem = screen.queryByText(unreadableLinesCopy);

      expect(setField).toHaveBeenLastCalledWith(
        CODE_HIGHLIGHTED_LINES_FIELD,
        MOCK_HIGHLIGHTED_LINES,
      );
      expect(problem).not.toBeInTheDocument();
    });
  });
});

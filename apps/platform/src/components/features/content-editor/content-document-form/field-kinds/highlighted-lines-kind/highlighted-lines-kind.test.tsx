import { faker } from '@faker-js/faker';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { CODE_HIGHLIGHTED_LINES_FIELD } from '@platform/constants/code-language';
import messages from '@platform/i18n/messages/en.json';
import {
  MOCK_FIELD_KIND_ACCESS,
  mockFieldKindCopy,
} from '@platform/testing/content-editor/field-kind-fixtures';
import { customRender, screen } from '@platform/testing/custom-render';
import {
  MOCK_HIGHLIGHTED_LINES,
  MOCK_HIGHLIGHTED_LINES_ENTRY,
} from '@platform/testing/portable-text-editor/highlighted-lines-fixtures';
import { field } from '@shinefold/config/content-model';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { HighlightedLinesKind } from './highlighted-lines-kind';

faker.seed(8852);

const MOCK_LABEL = faker.lorem.words(2);
const LINES_NAME = { name: MOCK_LABEL };
const unreadableLinesCopy =
  messages.contentEditor.richText.insert.kinds.code.unreadableLines;
const onChange = vi.fn();

const defaultProps = {
  path: [CODE_HIGHLIGHTED_LINES_FIELD],
  field: field.array(CODE_HIGHLIGHTED_LINES_FIELD, { of: [field.number()] }),
  value: undefined,
  onChange,
  copy: mockFieldKindCopy({ label: MOCK_LABEL }),
  access: MOCK_FIELD_KIND_ACCESS,
};

const setup = customRender(HighlightedLinesKind, defaultProps);

describe(`<${HighlightedLinesKind.name}/>`, () => {
  let user: UserEvent;

  beforeEach(() => {
    onChange.mockClear();
    user = userEvent.setup();
  });

  it('writes the line numbers of a readable entry', async () => {
    setup();
    const lines = screen.getByRole('textbox', LINES_NAME);
    await user.type(lines, MOCK_HIGHLIGHTED_LINES_ENTRY);
    const problem = screen.queryByText(unreadableLinesCopy);

    expect(onChange).toHaveBeenLastCalledWith(MOCK_HIGHLIGHTED_LINES);
    expect(problem).not.toBeInTheDocument();
  });

  describe('with stored lines', () => {
    let lines: HTMLElement;

    beforeEach(() => {
      setup({ value: MOCK_HIGHLIGHTED_LINES });
      lines = screen.getByRole('textbox', LINES_NAME);
    });

    it('shows them as an entry', () => {
      expect(lines).toHaveValue(MOCK_HIGHLIGHTED_LINES_ENTRY);
    });

    it('unsets them once the entry is emptied', async () => {
      await user.clear(lines);

      expect(onChange).toHaveBeenLastCalledWith(undefined);
    });

    it('names an entry that is not line numbers as a problem and keeps them', async () => {
      await user.type(lines, faker.lorem.word());
      const problem = screen.getByText(unreadableLinesCopy);

      expect(problem).toBeVisible();
      expect(lines).toHaveAttribute(ARIA_ATTRIBUTE.INVALID, String(true));
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  it('shows the lines a block comes back with, as after an undo', () => {
    const { rerender } = setup({ value: [MOCK_HIGHLIGHTED_LINES[0]] });
    rerender(
      <HighlightedLinesKind {...defaultProps} value={MOCK_HIGHLIGHTED_LINES} />,
    );

    const lines = screen.getByRole('textbox', LINES_NAME);

    expect(lines).toHaveValue(MOCK_HIGHLIGHTED_LINES_ENTRY);
  });
});

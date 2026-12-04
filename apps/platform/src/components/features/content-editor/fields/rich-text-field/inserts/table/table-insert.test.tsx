import { faker } from '@faker-js/faker';
import { ContentField } from '@platform/components/features/content-editor/content-document-form';
import { richTextInsertCopyKey } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { KEY } from '@platform/constants/keyboard';
import { MEDIA_QUERY } from '@platform/constants/media-query';
import { POST_FIELD } from '@platform/constants/post-editor';
import { RICH_TEXT_TABLE_MAX_COLUMNS } from '@platform/constants/rich-text-table';
import messages from '@platform/i18n/messages/en.json';
import { resolveRichTextLinksAction } from '@platform/server/content/resolve-rich-text-links-action';
import { mockPostDocument } from '@platform/testing/content-editor/fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import {
  mockTable,
  mockTableCell,
  mockTableRow,
} from '@platform/testing/content-editor/rich-text-table-fixtures';
import {
  fireEvent,
  screen,
  waitFor,
  within,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { stubMatchingMediaQuery } from '@platform/testing/match-media';
import { mockTextBlock } from '@platform/testing/portable-text-editor/fixtures';
import { stubIsContentEditable } from '@platform/testing/portable-text-editor/stub-is-content-editable';
import {
  CONTENT_RULE,
  PORTABLE_TEXT_BLOCK_TYPE,
  RICH_TEXT_DECORATOR,
} from '@shinefold/config/constants';
import userEvent from '@testing-library/user-event';

faker.seed(8441);

const { TABLE } = PORTABLE_TEXT_BLOCK_TYPE;
const insertCopy = messages.contentEditor.richText.insert;
const kindCopy = insertCopy.kinds.table;
const tableCopy = messages.contentEditor.richText.table;
const tInsert = makeEnTranslator('contentEditor.richText.insert');
const tTable = makeEnTranslator('contentEditor.richText.table');
const MOCK_PARAGRAPH = faker.lorem.words(4);
const MOCK_BOLD_TEXT = faker.lorem.word();
const SUMMARY_KEY = richTextInsertCopyKey.summary(TABLE);
const HINT = tInsert(richTextInsertCopyKey.hint(TABLE), {
  max: RICH_TEXT_TABLE_MAX_COLUMNS,
});
const HIDDEN_TEXT = 'script, style, [hidden]';
const PHONE_WARNING =
  messages.contentModel.rules[CONTENT_RULE.TABLE_COLUMN_COUNT];

const cellName = (row: number, column: number) =>
  tTable('cellName', { row, column });
const summaryOf = (columns: number, rows: number) =>
  tInsert(SUMMARY_KEY, { columns, rows });
const columnLimit = (count: number) =>
  tTable('columnLimit', { count, max: RICH_TEXT_TABLE_MAX_COLUMNS });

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

const findCard = (columns: number, rows: number) =>
  screen.findByRole('group', {
    name: `${kindCopy.name} ${summaryOf(columns, rows)}`,
  });

const openTable = async (content: readonly unknown[]) => {
  setup(content);
  const edit = await screen.findByRole('button', { name: insertCopy.edit });
  await userEvent.click(edit);
  return screen.findByRole('group', { name: kindCopy.name });
};

const toolbarButton = (name: string) => {
  const toolbar = screen.getByRole('toolbar', { name: kindCopy.name });

  return within(toolbar).getByRole('button', { name });
};

const selectCell = async (row: number, column: number) => {
  const view = screen.getByRole('button', {
    name: new RegExp(cellName(row, column)),
  });
  await userEvent.click(view);
  return screen.findByRole('textbox', { name: cellName(row, column) });
};

describe('the table insert', () => {
  beforeEach(() => {
    stubIsContentEditable();
    stubMatchingMediaQuery(MEDIA_QUERY.MD_UP);
    vi.mocked(resolveRichTextLinksAction).mockResolvedValue({
      isLoaded: true,
      links: [],
    });
  });

  describe('from the insert menu', () => {
    let item: HTMLElement;

    beforeEach(async () => {
      setup([mockTextBlock({ text: MOCK_PARAGRAPH })]);
      const paragraph = await screen.findByText(MOCK_PARAGRAPH);
      await userEvent.click(paragraph);
      const insert = screen.getByRole('button', { name: insertCopy.insert });
      await userEvent.click(insert);
      item = await screen.findByRole('menuitem', {
        name: new RegExp(kindCopy.name),
      });
    });

    it('is offered with its column limit', () => {
      expect(item).toHaveTextContent(HINT);
    });

    it('adds three columns by three rows with a header row and the first cell selected', async () => {
      await userEvent.click(item);
      const card = await findCard(3, 3);
      const firstCell = await screen.findByRole('textbox', {
        name: cellName(1, 1),
      });
      const headers = screen.getAllByRole('columnheader');
      const cells = screen.getAllByRole('cell');

      expect(card).toBeVisible();
      expect(headers).toHaveLength(3);
      expect(cells).toHaveLength(6);
      await waitFor(() => {
        expect(firstCell).toHaveFocus();
      });
    });
  });

  describe('with a table written in the Studio', () => {
    beforeEach(async () => {
      await openTable([
        mockTextBlock({ text: MOCK_PARAGRAPH }),
        mockTable(3, 3),
      ]);
    });

    it.each([
      { action: tableCopy.rowAbove, columns: 3, rows: 4 },
      { action: tableCopy.rowBelow, columns: 3, rows: 4 },
      { action: tableCopy.columnLeft, columns: 4, rows: 3 },
      { action: tableCopy.columnRight, columns: 4, rows: 3 },
      { action: tableCopy.deleteRow, columns: 3, rows: 2 },
      { action: tableCopy.deleteColumn, columns: 2, rows: 3 },
    ])('$action resizes it', async ({ action, columns, rows }) => {
      const button = toolbarButton(action);
      await userEvent.click(button);
      const card = await findCard(columns, rows);

      expect(card).toBeVisible();
    });

    it('makes the first row ordinary cells once it is not a header', async () => {
      const header = screen.getByRole('checkbox', {
        name: tableCopy.firstRowHeader,
      });
      await userEvent.click(header);

      await waitFor(() => {
        const headers = screen.queryAllByRole('columnheader');

        expect(headers).toEqual([]);
      });
      const cells = screen.getAllByRole('cell');

      expect(cells).toHaveLength(9);
    });

    it('moves to the next cell on Tab and back on Shift+Tab', async () => {
      await userEvent.tab();
      const second = await screen.findByRole('textbox', {
        name: cellName(1, 2),
      });
      await waitFor(() => {
        expect(second).toHaveFocus();
      });

      await userEvent.tab({ shift: true });
      const first = await screen.findByRole('textbox', {
        name: cellName(1, 1),
      });
      await waitFor(() => {
        expect(first).toHaveFocus();
      });
    });

    it('edits the cell that is clicked', async () => {
      const cell = await selectCell(2, 3);

      await waitFor(() => {
        expect(cell).toHaveFocus();
      });
    });

    it('hands Tab in the last cell back to the browser', async () => {
      const last = await selectCell(3, 3);
      await userEvent.click(last);
      const isNotCancelled = fireEvent.keyDown(last, { key: KEY.TAB });

      expect(isNotCancelled).toBe(true);
    });
  });

  it.each([tableCopy.deleteRow, tableCopy.deleteColumn])(
    'cannot %s on a table of one cell',
    async (action) => {
      await openTable([mockTable(1, 1)]);
      const button = toolbarButton(action);

      expect(button).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
    },
  );

  describe.each([RICH_TEXT_TABLE_MAX_COLUMNS, RICH_TEXT_TABLE_MAX_COLUMNS + 1])(
    'with a table of %i columns',
    (columns) => {
      const limit = columnLimit(columns);

      beforeEach(async () => {
        await openTable([mockTable(columns, 2)]);
      });

      it('opens it whole and says it is at the limit', () => {
        const headers = screen.getAllByRole('columnheader');
        const note = screen.getByText(limit, { ignore: HIDDEN_TEXT });

        expect(headers).toHaveLength(columns);
        expect(note).toBeVisible();
      });

      it.each([tableCopy.columnLeft, tableCopy.columnRight])(
        'disables %s with the limit as its reason',
        (action) => {
          const button = toolbarButton(action);

          expect(button).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
          expect(button).toHaveAccessibleDescription(limit);
        },
      );
    },
  );

  it('warns about phones from five columns', async () => {
    const form = await openTable([mockTable(5, 2)]);
    const warning = await within(form).findByText(PHONE_WARNING);

    expect(warning).toBeVisible();
  });

  describe('with a table of no cells', () => {
    beforeEach(async () => {
      await openTable([mockTable(0, 0)]);
    });

    it('acts on nothing else until a cell is selected', () => {
      const rowAbove = toolbarButton(tableCopy.rowAbove);

      expect(rowAbove).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
      expect(rowAbove).toHaveAccessibleDescription(tableCopy.selectCellFirst);
    });

    it('adds a row below with nothing selected', async () => {
      const rowBelow = toolbarButton(tableCopy.rowBelow);
      await userEvent.click(rowBelow);
      const card = await findCard(1, 1);

      expect(card).toBeVisible();
    });
  });

  it('fills the short rows of a ragged table to the widest one', async () => {
    await openTable([mockTable(3, 2, 1, [mockTableRow(3), mockTableRow(1)])]);
    const cells = screen.getAllByRole('cell');

    expect(cells).toHaveLength(3);
  });

  it('keeps a filled-in cell editing the same field across a re-render', async () => {
    await openTable([mockTable(3, 2, 0, [mockTableRow(3), mockTableRow(1)])]);
    const padded = await selectCell(2, 3);
    const header = screen.getByRole('checkbox', {
      name: tableCopy.firstRowHeader,
    });
    await userEvent.click(header);
    await screen.findAllByRole('columnheader');
    const after = screen.getByRole('textbox', { name: cellName(2, 3) });

    expect(after).toBe(padded);
  });

  it('keeps the text typed into a cell once another cell is selected', async () => {
    await openTable([mockTable(2, 2, 0, [mockTableRow(2), mockTableRow(2)])]);
    const cell = await screen.findByRole('textbox', { name: cellName(1, 1) });
    await userEvent.click(cell);
    await userEvent.keyboard(MOCK_PARAGRAPH);
    await selectCell(2, 2);
    const view = await screen.findByRole('button', {
      name: new RegExp(cellName(1, 1)),
    });

    await waitFor(() => {
      expect(view).toHaveTextContent(MOCK_PARAGRAPH);
    });
  });

  it('shows the formatted text of the cells it is not editing', async () => {
    const boldCell = mockTableCell(MOCK_BOLD_TEXT, [
      RICH_TEXT_DECORATOR.STRONG,
    ]);
    await openTable([
      mockTable(2, 2, 1, [
        mockTableRow(2),
        mockTableRow(2, [boldCell, mockTableCell()]),
      ]),
    ]);
    const cell = screen.getByRole('button', {
      name: new RegExp(cellName(2, 1)),
    });
    const text = within(cell).getByText(MOCK_BOLD_TEXT);

    expect(text).toBeVisible();
  });
});

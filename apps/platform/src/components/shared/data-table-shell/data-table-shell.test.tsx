import { faker } from '@faker-js/faker';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import {
  DATA_TABLE_SHELL_ROWS_TEST_ID,
  DATA_TABLE_STACKING,
} from '@platform/constants/data-table';
import { act, renderWithIntl, screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { holdNavigation } from '@platform/testing/held-navigation';
import { SORT_DIRECTION } from '@shinefold/config/constants';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import type { ComponentProps } from 'react';

import { DataTableShell } from './data-table-shell';
import { useDataTableShellLoading } from './data-table-shell-loading-context';

faker.seed(5995);

type TItem = { id: string; name: string; status?: string };
type TShellProps = ComponentProps<typeof DataTableShell<TItem>>;
type TColumn = TShellProps['columns'][number];

const MOCK_EMPTY_MESSAGE = faker.lorem.sentence();
const MOCK_ARIA_LABEL = faker.lorem.word();
const MOCK_COLUMN_LABEL = faker.lorem.word();
const MOCK_FIRST_ITEM: TItem = {
  id: faker.string.uuid(),
  name: faker.company.name(),
  status: faker.lorem.word(),
};
const MOCK_SECOND_ITEM: TItem = {
  id: faker.string.uuid(),
  name: faker.company.name(),
};
const MOCK_ITEMS = [MOCK_FIRST_ITEM, MOCK_SECOND_ITEM];
const MOCK_TOOLBAR_LABEL = faker.lorem.words(2);
const MOCK_TITLE_ID = faker.lorem.slug();
const MOCK_TITLE = faker.lorem.words(2);
const MOCK_COUNT = faker.lorem.words(2);
const MOCK_SUPPORTING_TEXT = faker.lorem.sentence();
const MOCK_NOTE = faker.lorem.sentence();
const MOCK_FOOTER = faker.lorem.sentence();
const MOCK_ACTIONS_LABEL = faker.lorem.word();
const MOCK_STATUS_LABEL = faker.lorem.words(2);
const MOCK_ID_LABEL = faker.lorem.words(3);
const MOCK_NAME_COLUMN = faker.string.alpha(8);
const MOCK_STATUS_COLUMN = faker.string.alpha(8);
const MOCK_ID_COLUMN = faker.string.alpha(8);
const MOCK_ACTIONS_COLUMN = faker.string.alpha(8);
const LOADING = makeEnTranslator('dataTableShell')('loading');
const MOCK_LOAD_LABEL = faker.lorem.words(2);
const MOCK_GROUP_LABEL = faker.lorem.word();
const MOCK_COLUMN_COUNT = 4;

const ToolbarLoadControl = ({ onLoad }: { onLoad: () => void }) => {
  const { startTransition } = useDataTableShellLoading();

  return (
    <button type="button" onClick={() => startTransition(onLoad)}>
      {MOCK_LOAD_LABEL}
    </button>
  );
};

const ItemRow = ({ item }: { item: TItem }) => (
  <DataTableShell.Row>
    <DataTableShell.Cell column={MOCK_NAME_COLUMN}>
      {item.name}
    </DataTableShell.Cell>
    {item.status && (
      <DataTableShell.Cell column={MOCK_STATUS_COLUMN}>
        {item.status}
      </DataTableShell.Cell>
    )}
    <DataTableShell.Cell column={MOCK_ID_COLUMN}>{item.id}</DataTableShell.Cell>
    <DataTableShell.Cell column={MOCK_ACTIONS_COLUMN}>
      {null}
    </DataTableShell.Cell>
  </DataTableShell.Row>
);

const renderTable = (
  items: TItem[],
  {
    sort,
    stacking,
    children,
  }: Pick<TColumn, 'sort'> & Pick<TShellProps, 'stacking' | 'children'> = {},
) =>
  renderWithIntl(
    <DataTableShell
      items={items}
      emptyMessage={MOCK_EMPTY_MESSAGE}
      ariaLabel={MOCK_ARIA_LABEL}
      stacking={stacking}
      columns={[
        { key: MOCK_NAME_COLUMN, label: MOCK_COLUMN_LABEL, sort },
        { key: MOCK_STATUS_COLUMN, label: MOCK_STATUS_LABEL },
        { key: MOCK_ID_COLUMN, label: MOCK_ID_LABEL },
        { key: MOCK_ACTIONS_COLUMN, label: MOCK_ACTIONS_LABEL },
      ]}
      renderRow={(item) => <ItemRow key={item.id} item={item} />}
    >
      {children}
    </DataTableShell>,
  );

describe(`<${DataTableShell.name}/>`, () => {
  describe('with no items', () => {
    beforeEach(() => {
      renderTable([]);
    });

    it('shows the empty message', () => {
      const emptyMessage = screen.getByText(MOCK_EMPTY_MESSAGE);

      expect(emptyMessage).toBeVisible();
    });

    it('renders no table', () => {
      const table = screen.queryByRole('table');

      expect(table).not.toBeInTheDocument();
    });
  });

  describe('with items', () => {
    beforeEach(() => {
      renderTable(MOCK_ITEMS);
    });

    it('renders a header per labelled column', () => {
      const columnHeader = screen.getByRole('columnheader', {
        name: MOCK_COLUMN_LABEL,
      });

      expect(columnHeader).toBeVisible();
    });

    it.each([MOCK_FIRST_ITEM, MOCK_SECOND_ITEM])(
      'renders a row for $name',
      ({ name }) => {
        const cell = screen.getByRole(ARIA_ROLE.CELL, { name });

        expect(cell).toBeVisible();
      },
    );

    it('hides the empty message', () => {
      const emptyMessage = screen.queryByText(MOCK_EMPTY_MESSAGE);

      expect(emptyMessage).not.toBeInTheDocument();
    });

    it('wraps the table in a named, keyboard-focusable scroll region', () => {
      const region = screen.getByRole('region', { name: MOCK_ARIA_LABEL });
      const table = screen.getByRole('table');

      expect(region).toContainElement(table);
      expect(region).toHaveAttribute('tabindex', '0');
    });
  });

  describe('stacked', () => {
    beforeEach(() => {
      renderTable(MOCK_ITEMS, { stacking: DATA_TABLE_STACKING.ROWS });
    });

    it.each([MOCK_FIRST_ITEM, MOCK_SECOND_ITEM])(
      'names each cell of a wrapped row for $name after its own column',
      ({ name, id }) => {
        const nameCell = screen.getByRole(ARIA_ROLE.CELL, {
          name: `${MOCK_COLUMN_LABEL} ${name}`,
        });
        const idCell = screen.getByRole(ARIA_ROLE.CELL, {
          name: `${MOCK_ID_LABEL} ${id}`,
        });

        expect(nameCell).toBeInTheDocument();
        expect(idCell).toBeInTheDocument();
      },
    );

    it('names a conditional middle cell after its column', () => {
      const statusCell = screen.getByRole(ARIA_ROLE.CELL, {
        name: `${MOCK_STATUS_LABEL} ${MOCK_FIRST_ITEM.status}`,
      });

      expect(statusCell).toBeInTheDocument();
    });

    it('leaves an empty cell unlabelled, naming its column only in the head row', () => {
      const actionsLabels = screen.getAllByText(MOCK_ACTIONS_LABEL);
      const actionsHeader = screen.getByRole('columnheader', {
        name: MOCK_ACTIONS_LABEL,
      });

      expect(actionsLabels).toEqual([actionsHeader]);
    });
  });

  describe.each([
    { layout: 'in a table', stacking: undefined },
    { layout: 'stacked', stacking: DATA_TABLE_STACKING.ROWS },
  ])('with a group row $layout', ({ stacking }) => {
    beforeEach(() => {
      renderWithIntl(
        <DataTableShell
          items={MOCK_ITEMS}
          emptyMessage={MOCK_EMPTY_MESSAGE}
          ariaLabel={MOCK_ARIA_LABEL}
          stacking={stacking}
          columns={[
            { key: MOCK_NAME_COLUMN, label: MOCK_COLUMN_LABEL },
            { key: MOCK_STATUS_COLUMN, label: MOCK_STATUS_LABEL },
            { key: MOCK_ID_COLUMN, label: MOCK_ID_LABEL },
            { key: MOCK_ACTIONS_COLUMN, label: MOCK_ACTIONS_LABEL },
          ]}
          renderRow={(item) =>
            item === MOCK_FIRST_ITEM ? (
              <DataTableShell.GroupRow key={item.id}>
                {MOCK_GROUP_LABEL}
              </DataTableShell.GroupRow>
            ) : (
              <ItemRow key={item.id} item={item} />
            )
          }
        />,
      );
    });

    it('heads the rows under it across every column', () => {
      const groupHeader = screen.getByRole(ARIA_ROLE.ROWHEADER, {
        name: MOCK_GROUP_LABEL,
      });

      expect(groupHeader).toHaveAttribute('colspan', String(MOCK_COLUMN_COUNT));
    });
  });

  describe('with a sortable column', () => {
    const onSort = vi.fn();
    let user: UserEvent;

    beforeEach(() => {
      onSort.mockReset();
      user = userEvent.setup();
    });

    it('marks the sorted column and asks to sort when its header is clicked', async () => {
      renderTable(MOCK_ITEMS, {
        sort: { direction: SORT_DIRECTION.ASCENDING, onSort },
      });

      const header = screen.getByRole('columnheader', {
        name: MOCK_COLUMN_LABEL,
      });
      const sortButton = screen.getByRole('button', {
        name: MOCK_COLUMN_LABEL,
      });
      await user.click(sortButton);

      expect(header).toHaveAttribute(
        ARIA_ATTRIBUTE.SORT,
        SORT_DIRECTION.ASCENDING,
      );
      expect(onSort).toHaveBeenCalledOnce();
    });

    it('leaves an unsorted column without a sort state', () => {
      renderTable(MOCK_ITEMS, { sort: { direction: undefined, onSort } });

      const header = screen.getByRole('columnheader', {
        name: MOCK_COLUMN_LABEL,
      });

      expect(header).not.toHaveAttribute(ARIA_ATTRIBUTE.SORT);
    });
  });

  describe.each([
    ['above the rows', MOCK_ITEMS],
    ['above the empty message', []],
  ])('with every opt-in part %s', (_, items) => {
    beforeEach(() => {
      renderTable(items, {
        children: (
          <>
            <DataTableShell.Title
              id={MOCK_TITLE_ID}
              count={MOCK_COUNT}
              supportingText={MOCK_SUPPORTING_TEXT}
            >
              {MOCK_TITLE}
            </DataTableShell.Title>
            <DataTableShell.Toolbar>
              <button type="button">{MOCK_TOOLBAR_LABEL}</button>
            </DataTableShell.Toolbar>
            <DataTableShell.Note>{MOCK_NOTE}</DataTableShell.Note>
            <DataTableShell.Footer>{MOCK_FOOTER}</DataTableShell.Footer>
          </>
        ),
      });
    });

    it('names the card after a focusable title heading', () => {
      const heading = screen.getByRole('heading', { name: MOCK_TITLE });
      const card = screen.getByRole('region', { name: MOCK_TITLE });

      expect(heading).toHaveAttribute('id', MOCK_TITLE_ID);
      expect(heading).toHaveAttribute('tabindex', '-1');
      expect(card).toContainElement(heading);
    });

    it.each([
      ['count', MOCK_COUNT],
      ['supporting line', MOCK_SUPPORTING_TEXT],
      ['note', MOCK_NOTE],
      ['footer row', MOCK_FOOTER],
    ])('shows the %s', (_part, text) => {
      const shown = screen.getByText(text);

      expect(shown).toBeVisible();
    });

    it('keeps the toolbar above the card, outside it', () => {
      const toolbarControl = screen.getByRole('button', {
        name: MOCK_TOOLBAR_LABEL,
      });
      const card = screen.getByRole('region', { name: MOCK_TITLE });

      expect(toolbarControl).toBeVisible();
      expect(card).not.toContainElement(toolbarControl);
    });
  });

  describe.each([
    ['items', MOCK_ITEMS],
    ['no items', []],
  ])('while a toolbar control loads, with %s', (_case, items) => {
    let user: UserEvent;
    let arrive: () => Promise<void>;

    beforeEach(async () => {
      user = userEvent.setup();
      const load = vi.fn();
      const held = holdNavigation(load);
      arrive = held.arrive;
      renderTable(items, {
        children: (
          <DataTableShell.Toolbar>
            <held.NavigationGate />
            <ToolbarLoadControl onLoad={load} />
          </DataTableShell.Toolbar>
        ),
      });
      const control = screen.getByRole('button', { name: MOCK_LOAD_LABEL });
      await act(() => user.click(control));
    });

    it('marks the rows busy and says the list is loading', () => {
      const rows = screen.getByTestId(DATA_TABLE_SHELL_ROWS_TEST_ID);
      const status = screen.getByRole('status');

      expect(rows).toHaveAttribute(ARIA_ATTRIBUTE.BUSY, String(true));
      expect(status).toHaveTextContent(LOADING);
    });

    it('drops the busy mark and the announcement once the rows arrive', async () => {
      await arrive();
      const rows = screen.getByTestId(DATA_TABLE_SHELL_ROWS_TEST_ID);
      const status = screen.getByRole('status');

      expect(rows).not.toHaveAttribute(ARIA_ATTRIBUTE.BUSY);
      expect(status).toBeEmptyDOMElement();
    });
  });
});

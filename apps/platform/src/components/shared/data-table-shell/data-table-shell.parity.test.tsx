import { faker } from '@faker-js/faker';
import { DATA_TABLE_PHONE_ROLE } from '@platform/constants/data-table';
import {
  PREVIEW_DEVICE,
  type TPreviewDevice,
} from '@platform/constants/preview';
import { TEXT_INPUT_TYPE } from '@platform/constants/text-input';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { page } from 'vitest/browser';

import { DataTableShell } from './data-table-shell';

faker.seed(8733);

const MOCK_NARROW_CARD_WIDTH = '480px';
const MOCK_TITLE = faker.lorem.words(3);
const MOCK_FIRST_DETAIL = faker.lorem.word();
const MOCK_SECOND_DETAIL = faker.lorem.word();
const MOCK_HIDDEN = faker.lorem.words(2);
const MOCK_OPEN = faker.lorem.word();
const MOCK_PIN = faker.lorem.word();
const MOCK_SEARCH = faker.lorem.word();
const MOCK_CARD_TITLE = faker.lorem.words(2);
const MOCK_CARD_TITLE_ID = faker.lorem.slug();
const MOCK_COLUMN = {
  TITLE: faker.string.alpha(8),
  FIRST_DETAIL: faker.string.alpha(8),
  SECOND_DETAIL: faker.string.alpha(8),
  HIDDEN: faker.string.alpha(8),
  ACTIONS: faker.string.alpha(8),
};

const PhoneRowTable = ({ hasTwoActions }: { hasTwoActions: boolean }) => (
  <DataTableShell
    items={[faker.string.uuid()]}
    emptyMessage={faker.lorem.sentence()}
    ariaLabel={faker.lorem.word()}
    isStacked={true}
    columns={[
      {
        key: MOCK_COLUMN.TITLE,
        label: faker.lorem.word(),
        phoneRole: DATA_TABLE_PHONE_ROLE.TITLE,
      },
      {
        key: MOCK_COLUMN.FIRST_DETAIL,
        label: faker.lorem.word(),
        phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
      },
      {
        key: MOCK_COLUMN.HIDDEN,
        label: faker.lorem.word(),
        phoneRole: DATA_TABLE_PHONE_ROLE.HIDDEN,
      },
      {
        key: MOCK_COLUMN.SECOND_DETAIL,
        label: faker.lorem.word(),
        phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
      },
      {
        key: MOCK_COLUMN.ACTIONS,
        label: faker.lorem.word(),
        isLabelHidden: true,
        phoneRole: DATA_TABLE_PHONE_ROLE.ACTION,
      },
    ]}
    renderRow={(id) => (
      <DataTableShell.Row key={id}>
        <DataTableShell.Cell column={MOCK_COLUMN.TITLE}>
          <span>{MOCK_TITLE}</span>
        </DataTableShell.Cell>
        <DataTableShell.Cell column={MOCK_COLUMN.FIRST_DETAIL}>
          <span>{MOCK_FIRST_DETAIL}</span>
        </DataTableShell.Cell>
        <DataTableShell.Cell column={MOCK_COLUMN.HIDDEN}>
          <span>{MOCK_HIDDEN}</span>
        </DataTableShell.Cell>
        <DataTableShell.Cell column={MOCK_COLUMN.SECOND_DETAIL}>
          <span>{MOCK_SECOND_DETAIL}</span>
        </DataTableShell.Cell>
        <DataTableShell.Cell column={MOCK_COLUMN.ACTIONS}>
          <div>
            {hasTwoActions && <button type="button">{MOCK_PIN}</button>}
            <button type="button">{MOCK_OPEN}</button>
          </div>
        </DataTableShell.Cell>
      </DataTableShell.Row>
    )}
  >
    <DataTableShell.Title id={MOCK_CARD_TITLE_ID} count={faker.lorem.word()}>
      {MOCK_CARD_TITLE}
    </DataTableShell.Title>
    <DataTableShell.Toolbar>
      <input type={TEXT_INPUT_TYPE.SEARCH} aria-label={MOCK_SEARCH} />
    </DataTableShell.Toolbar>
  </DataTableShell>
);

type TRenderOptions = { hasTwoActions?: boolean; cardWidth?: string };

const renderTable = (
  device: TPreviewDevice,
  { hasTwoActions = false, cardWidth }: TRenderOptions = {},
) =>
  renderScreen(
    <div style={{ width: cardWidth }}>
      <PhoneRowTable hasTwoActions={hasTwoActions} />
    </div>,
    device,
  );

const boxOf = (text: string) =>
  page.getByText(text, { exact: true }).element().getBoundingClientRect();

const boxOfButton = (name: string) =>
  page.getByRole('button', { name }).element().getBoundingClientRect();

const isOneLine = (first: DOMRect, second: DOMRect) =>
  first.top < second.bottom && second.top < first.bottom;

const expectPhoneRow = () => {
  const title = boxOf(MOCK_TITLE);
  const firstDetail = boxOf(MOCK_FIRST_DETAIL);
  const secondDetail = boxOf(MOCK_SECOND_DETAIL);
  const open = boxOfButton(MOCK_OPEN);

  expect(isOneLine(title, open)).toBe(true);
  expect(open.left).toBeGreaterThan(title.right);
  expect(firstDetail.top).toBeGreaterThanOrEqual(open.bottom);
  expect(isOneLine(firstDetail, secondDetail)).toBe(true);
  expect(secondDetail.left).toBeGreaterThan(firstDetail.right);
};

describe(`<${DataTableShell.name}/> in a browser`, () => {
  it('lays a phone row out as title and action, then the details', async () => {
    await renderTable(PREVIEW_DEVICE.PHONE);

    expectPhoneRow();
    await expect
      .element(page.getByText(MOCK_HIDDEN, { exact: true }))
      .not.toBeVisible();
  });

  it('gives a cell of two actions its own line under the details on a phone', async () => {
    await renderTable(PREVIEW_DEVICE.PHONE, { hasTwoActions: true });

    const title = boxOf(MOCK_TITLE);
    const detail = boxOf(MOCK_FIRST_DETAIL);
    const pin = boxOfButton(MOCK_PIN);
    const open = boxOfButton(MOCK_OPEN);

    expect(detail.top).toBeGreaterThanOrEqual(title.bottom);
    expect(pin.top).toBeGreaterThanOrEqual(detail.bottom);
    expect(isOneLine(pin, open)).toBe(true);
  });

  it('takes the phone row when its card is narrow in a wide window', async () => {
    await renderTable(PREVIEW_DEVICE.DESKTOP, {
      cardWidth: MOCK_NARROW_CARD_WIDTH,
    });

    expectPhoneRow();
  });

  it('keeps every cell of a row on one line in a wide card', async () => {
    await renderTable(PREVIEW_DEVICE.DESKTOP);

    const title = boxOf(MOCK_TITLE);
    const cells = [MOCK_FIRST_DETAIL, MOCK_HIDDEN, MOCK_SECOND_DETAIL].map(
      boxOf,
    );

    expect(cells.every((cell) => isOneLine(title, cell))).toBe(true);
    expect(isOneLine(title, boxOfButton(MOCK_OPEN))).toBe(true);
  });

  it.each([PREVIEW_DEVICE.DESKTOP, PREVIEW_DEVICE.PHONE])(
    'sets the toolbar above the card at the %s width',
    async (device) => {
      await renderTable(device);

      const search = page
        .getByRole('searchbox', { name: MOCK_SEARCH })
        .element()
        .getBoundingClientRect();

      const card = page
        .getByRole('region', { name: MOCK_CARD_TITLE })
        .element()
        .getBoundingClientRect();

      expect(search.bottom).toBeLessThanOrEqual(card.top);
      await page.screenshot();
    },
  );
});

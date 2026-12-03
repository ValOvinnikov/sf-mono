import { faker } from '@faker-js/faker';
import { Button } from '@platform/components/shared/button';
import { FormField } from '@platform/components/shared/form-field';
import { IconSoloButton } from '@platform/components/shared/icon-solo-button';
import { IconToolbar } from '@platform/components/shared/icon-toolbar';
import { LanguagePicker } from '@platform/components/shared/language-picker';
import { ListSearch } from '@platform/components/shared/list-search';
import { OptionSelect } from '@platform/components/shared/option-select';
import { PageHeader } from '@platform/components/shared/page-header';
import { SegmentedControl } from '@platform/components/shared/segmented-control';
import { TextInput } from '@platform/components/shared/text-input';
import {
  PREVIEW_DEVICE,
  type TPreviewDevice,
} from '@platform/constants/preview';
import { SEGMENTED_LAYOUT } from '@platform/constants/segmented-control';
import { SELECT_APPEARANCE } from '@platform/constants/select-appearance';
import { mockIconToggleOption } from '@platform/testing/icon-toggle-group/fixtures';
import {
  COMPACT_CONTROL_HEIGHT_PX,
  MIN_PHONE_CONTROL_HEIGHT_PX,
  STANDARD_CONTROL_HEIGHT_PX,
} from '@platform/testing/parity/control-heights';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { ICONS, LOCALE_ISO_CODES, SIZE } from '@shinefold/config';
import type { ReactNode } from 'react';
import { page } from 'vitest/browser';

faker.seed(8736);

const { EN, FR } = LOCALE_ISO_CODES;
const MOCK_SEARCH_INPUT_ID = faker.string.alpha(8);
const MOCK_TEXT_LABEL = `text ${faker.lorem.word()}`;
const MOCK_SELECT_LABEL = `select ${faker.lorem.word()}`;
const MOCK_BUTTON_LABEL = `button ${faker.lorem.word()}`;
const MOCK_STRIP_LABEL = `strip ${faker.lorem.word()}`;
const MOCK_SEARCH_LABEL = `search ${faker.lorem.word()}`;
const MOCK_TOOLBAR_LABEL = `toolbar ${faker.lorem.word()}`;
const MOCK_TOGGLE_LABEL = `toggle ${faker.lorem.word()}`;
const MOCK_SOLO_LABEL = `solo ${faker.lorem.word()}`;
const MOCK_EDITING_LABEL = `editing ${faker.lorem.word()}`;
const MOCK_FIRST_VALUE = faker.lorem.word();
const MOCK_OPTIONS = [MOCK_FIRST_VALUE, faker.lorem.words(2)].map((label) => ({
  value: label,
  label,
}));

const Cell = ({ children }: { children: ReactNode }) => <div>{children}</div>;

const Row = ({ children }: { children: ReactNode }) => (
  <div className="flex items-end gap-2">{children}</div>
);

const standardRow = (
  <Row>
    <FormField label={MOCK_TEXT_LABEL}>
      <TextInput value="" onChange={vi.fn()} />
    </FormField>
    <OptionSelect
      options={MOCK_OPTIONS}
      value={MOCK_FIRST_VALUE}
      onChange={vi.fn()}
      aria={{ label: MOCK_SELECT_LABEL }}
    />
    <Button size={SIZE.XL}>{MOCK_BUTTON_LABEL}</Button>
    <Cell>
      <SegmentedControl
        aria={{ label: MOCK_STRIP_LABEL }}
        options={MOCK_OPTIONS}
        value={MOCK_FIRST_VALUE}
        onChange={vi.fn()}
        layout={SEGMENTED_LAYOUT.STRIP}
      />
    </Cell>
    <ListSearch
      inputId={MOCK_SEARCH_INPUT_ID}
      label={MOCK_SEARCH_LABEL}
      search=""
      onSearch={vi.fn()}
    />
  </Row>
);

const compactRow = (
  <Row>
    <OptionSelect
      options={MOCK_OPTIONS}
      value={MOCK_FIRST_VALUE}
      onChange={vi.fn()}
      aria={{ label: MOCK_SELECT_LABEL }}
      appearance={SELECT_APPEARANCE.COMPACT}
    />
    <Button size={SIZE.LG}>{MOCK_BUTTON_LABEL}</Button>
    <SegmentedControl
      aria={{ label: MOCK_STRIP_LABEL }}
      options={MOCK_OPTIONS}
      value={MOCK_FIRST_VALUE}
      onChange={vi.fn()}
      layout={SEGMENTED_LAYOUT.COMPACT_STRIP}
    />
    <IconToolbar
      ariaLabel={MOCK_TOOLBAR_LABEL}
      groups={[
        {
          ariaLabel: MOCK_TOGGLE_LABEL,
          options: [mockIconToggleOption(), mockIconToggleOption()],
          value: '',
          onChange: vi.fn(),
        },
      ]}
    >
      <IconSoloButton
        ariaLabel={MOCK_SOLO_LABEL}
        icon={ICONS.MAXIMIZE}
        onClick={vi.fn()}
      />
    </IconToolbar>
  </Row>
);

const standardControls = () => [
  page.getByRole('textbox', { name: MOCK_TEXT_LABEL }),
  page.getByRole('combobox', { name: MOCK_SELECT_LABEL }),
  page.getByRole('button', { name: MOCK_BUTTON_LABEL }),
  page.getByRole('group', { name: MOCK_STRIP_LABEL }),
  page.getByRole('searchbox', { name: MOCK_SEARCH_LABEL }),
];

const compactControls = () => [
  page.getByRole('combobox', { name: MOCK_SELECT_LABEL }),
  page.getByRole('button', { name: MOCK_BUTTON_LABEL }),
  page.getByRole('group', { name: MOCK_STRIP_LABEL }),
  page.getByRole('group', { name: MOCK_TOGGLE_LABEL }),
  page.getByRole('button', { name: MOCK_SOLO_LABEL }),
];

const rectsOf = (locators: ReturnType<typeof standardControls>) =>
  locators.map((locator) => locator.element().getBoundingClientRect());

const middleOf = ({ top, bottom }: DOMRect) => (top + bottom) / 2;

describe('Controls sharing a row in a browser', () => {
  it.each([
    {
      row: standardRow,
      controls: standardControls,
      height: STANDARD_CONTROL_HEIGHT_PX,
    },
    {
      row: compactRow,
      controls: compactControls,
      height: COMPACT_CONTROL_HEIGHT_PX,
    },
  ])(
    'stand $height px tall on desktop, level at top and bottom',
    async ({ row, controls, height }) => {
      await renderScreen(row, PREVIEW_DEVICE.DESKTOP);

      const [first, ...rest] = rectsOf(controls());

      expect(first?.height).toBe(height);
      for (const rect of rest) {
        expect(rect.height).toBe(height);
        expect(rect.top).toBe(first?.top);
        expect(rect.bottom).toBe(first?.bottom);
      }
      await page.screenshot();
    },
  );

  it.each([
    { row: standardRow, controls: standardControls },
    { row: compactRow, controls: compactControls },
  ])('stand at least 44px tall on a phone', async ({ row, controls }) => {
    await renderScreen(row, PREVIEW_DEVICE.PHONE);

    for (const rect of rectsOf(controls())) {
      expect(rect.height).toBeGreaterThanOrEqual(MIN_PHONE_CONTROL_HEIGHT_PX);
    }
  });

  it('keeps every compact control but the strip at the compact height on a tablet', async () => {
    await renderScreen(compactRow, PREVIEW_DEVICE.TABLET);

    const [select, button, , toggles, solo] = rectsOf(compactControls());

    for (const rect of [select, button, toggles, solo]) {
      expect(rect?.height).toBe(COMPACT_CONTROL_HEIGHT_PX);
    }
  });

  it.each([PREVIEW_DEVICE.PHONE, PREVIEW_DEVICE.DESKTOP])(
    "centres the Email header's select on the taller language strip at the %s width",
    async (device: TPreviewDevice) => {
      await renderScreen(
        <PageHeader
          title={faker.lorem.word()}
          actions={
            <>
              <OptionSelect
                options={MOCK_OPTIONS}
                value={MOCK_FIRST_VALUE}
                onChange={vi.fn()}
                aria={{ label: MOCK_EDITING_LABEL }}
              />
              <LanguagePicker
                locales={[EN, FR]}
                defaultLocale={EN}
                value={EN}
                onChange={vi.fn()}
                countCustomised={() => 0}
              />
            </>
          }
        />,
        device,
      );

      const select = page
        .getByRole('combobox', { name: MOCK_EDITING_LABEL })
        .element()
        .getBoundingClientRect();
      const strip = page
        .getByRole('radiogroup')
        .element()
        .getBoundingClientRect();

      expect(strip.height).toBeGreaterThan(select.height);
      expect(middleOf(select)).toBe(middleOf(strip));
    },
  );
});

import type { TContentFieldCopy } from '@platform/components/features/content-editor/content-document-form/use-content-field-copy';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { customRender, screen } from '@platform/testing/custom-render';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import { DISPLAY_MODE, type TDisplayMode } from '@shinefold/config/constants';
import { displayModeField } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import type { Mock } from 'vitest';

import { ChoiceTilesField } from './choice-tiles-field';

const tilesFaker = createMockFaker(8422);

const MOCK_LABEL = tilesFaker.lorem.words(2);
const MOCK_LOCK_REASON = tilesFaker.lorem.sentence();
const MOCK_OPTION_NAME: Record<TDisplayMode, string> = {
  [DISPLAY_MODE.GRID]: tilesFaker.lorem.word(),
  [DISPLAY_MODE.CAROUSEL]: tilesFaker.lorem.words(2),
};
const GRID_NAME = { name: MOCK_OPTION_NAME[DISPLAY_MODE.GRID] };
const CAROUSEL_NAME = { name: MOCK_OPTION_NAME[DISPLAY_MODE.CAROUSEL] };

const MOCK_COPY: TContentFieldCopy = {
  label: MOCK_LABEL,
  hint: undefined,
  error: undefined,
  warning: undefined,
  optionName: (value) => MOCK_OPTION_NAME[value as TDisplayMode],
};

const MOCK_ACCESS = {
  isReadOnly: false,
  lockReason: undefined,
  describedBy: undefined,
};

const MOCK_FIELD = displayModeField();

const setup = customRender(ChoiceTilesField, {
  path: [MOCK_FIELD.name],
  field: MOCK_FIELD,
  value: DISPLAY_MODE.GRID,
  onChange: vi.fn(),
  copy: MOCK_COPY,
  access: MOCK_ACCESS,
});

describe(`<${ChoiceTilesField.name}/>`, () => {
  let user: UserEvent;
  let onChange: Mock<(value: unknown) => void>;

  beforeEach(() => {
    user = userEvent.setup();
    onChange = vi.fn();
  });

  describe('editable', () => {
    beforeEach(() => {
      setup({ onChange });
    });

    it('shows one tile per option, named from the catalogue', () => {
      const group = screen.getByRole('radiogroup', { name: MOCK_LABEL });
      const tiles = screen.getAllByRole('radio');
      const gridTile = screen.getByRole('radio', GRID_NAME);
      const carouselTile = screen.getByRole('radio', CAROUSEL_NAME);

      expect(group).toBeVisible();
      expect(tiles).toHaveLength(2);
      expect(gridTile).toBeChecked();
      expect(carouselTile).not.toBeChecked();
    });

    it('reports the clicked tile value', async () => {
      const carouselTile = screen.getByRole('radio', CAROUSEL_NAME);
      await user.click(carouselTile);

      expect(onChange).toHaveBeenCalledExactlyOnceWith(DISPLAY_MODE.CAROUSEL);
    });

    it('picks the next tile with an arrow key', async () => {
      await user.tab();
      await user.keyboard(USER_EVENT_KEY.ARROW_RIGHT);

      expect(onChange).toHaveBeenCalledExactlyOnceWith(DISPLAY_MODE.CAROUSEL);
    });
  });

  describe('locked by the plan', () => {
    beforeEach(() => {
      setup({
        onChange,
        access: { ...MOCK_ACCESS, lockReason: MOCK_LOCK_REASON },
      });
    });

    it('greys every tile, keeps them reachable and shows the reason', async () => {
      const tiles = screen.getAllByRole('radio');
      const gridTile = screen.getByRole('radio', GRID_NAME);
      const reason = screen.getByText(MOCK_LOCK_REASON);

      await user.tab();

      tiles.forEach((tile) =>
        expect(tile).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true)),
      );
      expect(gridTile).toHaveFocus();
      expect(reason).toBeVisible();
    });

    it('ignores a click', async () => {
      const carouselTile = screen.getByRole('radio', CAROUSEL_NAME);
      await user.click(carouselTile);

      expect(onChange).not.toHaveBeenCalled();
    });
  });

  it('keeps a read-only field on its picked tile', async () => {
    setup({ onChange, access: { ...MOCK_ACCESS, isReadOnly: true } });
    const gridTile = screen.getByRole('radio', GRID_NAME);
    const carouselTile = screen.getByRole('radio', CAROUSEL_NAME);

    await user.click(carouselTile);

    expect(gridTile).toBeChecked();
    expect(onChange).not.toHaveBeenCalled();
  });
});

import { faker } from '@faker-js/faker';
import {
  PREVIEW_FRAME_FOCUS_MODE,
  PREVIEW_FRAME_MESSAGE_TYPE,
  type TPreviewFrameFocusMessage,
} from '@shinefold/config';
import { PREVIEW_MODULE_ID_ATTRIBUTE } from '@web/constants/draft-preview';
import { render, screen } from '@web/testing/custom-render';

import { applyPreviewFrameFocus } from './apply-preview-frame-focus';

faker.seed(8479);

const MOCK_FOCUSED_ID = faker.string.uuid();
const MOCK_OTHER_ID = faker.string.uuid();
const MOCK_OUTLINE_COLOR = faker.color.rgb({ format: 'css' });
const MOCK_ROOT_TEST_ID = 'root';
const MOCK_FOCUSED_TEST_ID = 'focused-module';
const MOCK_OTHER_TEST_ID = 'other-module';
const MOCK_PAGE_CONTENT_TEST_ID = 'page-content';
const UNSTYLED = '';

const moduleFrame = (id: string) => ({ [PREVIEW_MODULE_ID_ATTRIBUTE]: id });

const focus = (
  overrides: Partial<TPreviewFrameFocusMessage> = {},
): (() => void) =>
  applyPreviewFrameFocus(screen.getByTestId(MOCK_ROOT_TEST_ID), {
    type: PREVIEW_FRAME_MESSAGE_TYPE.FOCUS,
    moduleIds: [MOCK_FOCUSED_ID],
    mode: PREVIEW_FRAME_FOCUS_MODE.OUTLINE,
    outlineColor: MOCK_OUTLINE_COLOR,
    ...overrides,
  });

const dimRest = (moduleIds = [MOCK_FOCUSED_ID]) =>
  focus({ moduleIds, mode: PREVIEW_FRAME_FOCUS_MODE.DIM_REST });

const stubTop = (y: number) => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
    DOMRect.fromRect({ y, height: 1 }),
  );
};

describe(applyPreviewFrameFocus, () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
    render(
      <div data-testid={MOCK_ROOT_TEST_ID}>
        <div {...moduleFrame(MOCK_FOCUSED_ID)}>
          <section data-testid={MOCK_FOCUSED_TEST_ID} />
        </div>
        <main>
          <article data-testid={MOCK_PAGE_CONTENT_TEST_ID} />
          <div {...moduleFrame(MOCK_OTHER_ID)}>
            <section data-testid={MOCK_OTHER_TEST_ID} />
          </div>
        </main>
      </div>,
    );
  });

  it('outlines the named module in the given colour, and nothing else', () => {
    focus();

    const focused = screen.getByTestId(MOCK_FOCUSED_TEST_ID);
    const other = screen.getByTestId(MOCK_OTHER_TEST_ID);

    expect(focused.style.outlineColor).toBe(MOCK_OUTLINE_COLOR);
    expect(other.style.outlineColor).toBe(UNSTYLED);
  });

  it.each([
    { position: 'off screen', y: window.innerHeight + 1, scrollCount: 1 },
    { position: 'on screen', y: 0, scrollCount: 0 },
  ])(
    'scrolls the outlined module $scrollCount time(s) when it is $position',
    ({ y, scrollCount }) => {
      stubTop(y);

      focus();

      const focused = screen.getByTestId(MOCK_FOCUSED_TEST_ID);

      expect(focused.scrollIntoView).toHaveBeenCalledTimes(scrollCount);
    },
  );

  it('removes the outline when cleared', () => {
    focus()();

    const focused = screen.getByTestId(MOCK_FOCUSED_TEST_ID);

    expect(focused.style.outlineColor).toBe(UNSTYLED);
  });

  it('dims everything but the named module', () => {
    dimRest();

    const focused = screen.getByTestId(MOCK_FOCUSED_TEST_ID);
    const main = screen.getByRole('main');

    expect(focused.style.opacity).toBe(UNSTYLED);
    expect(main.style.opacity).not.toBe(UNSTYLED);
  });

  it('keeps a container of the named module bright, dimming its other content', () => {
    dimRest([MOCK_OTHER_ID]);

    const main = screen.getByRole('main');
    const other = screen.getByTestId(MOCK_OTHER_TEST_ID);
    const focused = screen.getByTestId(MOCK_FOCUSED_TEST_ID);
    const pageContent = screen.getByTestId(MOCK_PAGE_CONTENT_TEST_ID);

    expect(main.style.opacity).toBe(UNSTYLED);
    expect(other.style.opacity).toBe(UNSTYLED);
    expect(focused.style.opacity).not.toBe(UNSTYLED);
    expect(pageContent.style.opacity).not.toBe(UNSTYLED);
  });

  it('restores full strength when cleared', () => {
    dimRest()();

    const main = screen.getByRole('main');

    expect(main.style.opacity).toBe(UNSTYLED);
  });

  it.each(Object.values(PREVIEW_FRAME_FOCUS_MODE))(
    'changes nothing in %s mode for an empty list',
    (mode) => {
      focus({ moduleIds: [], mode });

      const main = screen.getByRole('main');

      expect(main.style.cssText).toBe(UNSTYLED);
    },
  );
});

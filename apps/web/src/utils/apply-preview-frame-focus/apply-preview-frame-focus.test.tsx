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
const MOCK_OUTLINE_COLOR = 'rgb(12, 34, 56)';
const ROOT_TEST_ID = 'root';
const FOCUSED_TEST_ID = 'focused-module';
const OTHER_TEST_ID = 'other-module';
const PAGE_CONTENT_TEST_ID = 'page-content';
const UNSTYLED = '';

const moduleFrame = (id: string) => ({ [PREVIEW_MODULE_ID_ATTRIBUTE]: id });

const focus = (
  overrides: Partial<TPreviewFrameFocusMessage> = {},
): (() => void) =>
  applyPreviewFrameFocus(screen.getByTestId(ROOT_TEST_ID), {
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
      <div data-testid={ROOT_TEST_ID}>
        <div {...moduleFrame(MOCK_FOCUSED_ID)}>
          <section data-testid={FOCUSED_TEST_ID} />
        </div>
        <main>
          <article data-testid={PAGE_CONTENT_TEST_ID} />
          <div {...moduleFrame(MOCK_OTHER_ID)}>
            <section data-testid={OTHER_TEST_ID} />
          </div>
        </main>
      </div>,
    );
  });

  it('outlines the named module in the given colour, and nothing else', () => {
    focus();

    const focused = screen.getByTestId(FOCUSED_TEST_ID);
    const other = screen.getByTestId(OTHER_TEST_ID);

    expect(focused.style.outlineColor).toBe(MOCK_OUTLINE_COLOR);
    expect(other.style.outlineColor).toBe(UNSTYLED);
  });

  it('scrolls the outlined module into view when it is off screen', () => {
    stubTop(window.innerHeight + 1);

    focus();

    const focused = screen.getByTestId(FOCUSED_TEST_ID);

    expect(focused.scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it('keeps the scroll position when the outlined module is on screen', () => {
    stubTop(0);

    focus();

    const focused = screen.getByTestId(FOCUSED_TEST_ID);

    expect(focused.scrollIntoView).not.toHaveBeenCalled();
  });

  it('removes the outline when cleared', () => {
    focus()();

    const focused = screen.getByTestId(FOCUSED_TEST_ID);

    expect(focused.style.outlineColor).toBe(UNSTYLED);
  });

  it('dims everything but the named module', () => {
    dimRest();

    const focused = screen.getByTestId(FOCUSED_TEST_ID);
    const main = screen.getByRole('main');

    expect(focused.style.opacity).toBe(UNSTYLED);
    expect(main.style.opacity).not.toBe(UNSTYLED);
  });

  it('keeps a container of the named module bright, dimming its other content', () => {
    dimRest([MOCK_OTHER_ID]);

    const main = screen.getByRole('main');
    const other = screen.getByTestId(OTHER_TEST_ID);
    const focused = screen.getByTestId(FOCUSED_TEST_ID);
    const pageContent = screen.getByTestId(PAGE_CONTENT_TEST_ID);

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

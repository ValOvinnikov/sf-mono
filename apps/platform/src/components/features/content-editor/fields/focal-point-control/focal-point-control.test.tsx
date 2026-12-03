import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import {
  FOCAL_POINT_CENTRE,
  FOCAL_POINT_IMAGE_TEST_ID,
} from '@platform/constants/focal-point';
import { customRender, screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import { mockMediaImageDetails } from '@platform/testing/media/fixtures';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { FocalPointControl } from './focal-point-control';

const t = makeEnTranslator('contentEditor.focalPoint');
const MOCK_FRAME_SIZE = 200;
const MOCK_POINT = { x: 0.3, y: 0.6 };
const { ARROW_DOWN, ARROW_LEFT, ARROW_RIGHT, ARROW_UP, HOME } = USER_EVENT_KEY;

const onChange = vi.fn();
const setup = customRender(FocalPointControl, {
  image: mockMediaImageDetails(),
  focalPoint: MOCK_POINT,
  onChange,
});

const thePoint = () => screen.getByRole('slider', { name: t('label') });

describe(`<${FocalPointControl.name}/>`, () => {
  let user: UserEvent;

  beforeEach(() => {
    user = userEvent.setup();
  });

  it('says where the point is', () => {
    setup();

    expect(thePoint()).toHaveAttribute(
      ARIA_ATTRIBUTE.VALUETEXT,
      t('valueText', { x: 30, y: 60 }),
    );
    expect(thePoint()).toHaveAttribute(ARIA_ATTRIBUTE.VALUENOW, String(30));
    expect(thePoint()).toHaveAttribute(
      'aria-roledescription',
      t('roleDescription'),
    );
  });

  it('puts the point at the centre of an image that has none', () => {
    setup({ focalPoint: undefined });

    expect(thePoint()).toHaveAttribute(
      ARIA_ATTRIBUTE.VALUETEXT,
      t('valueText', { x: 50, y: 50 }),
    );
  });

  it.each([
    [ARROW_RIGHT, { x: 0.31, y: 0.6 }],
    [ARROW_LEFT, { x: 0.29, y: 0.6 }],
    [ARROW_UP, { x: 0.3, y: 0.59 }],
    [ARROW_DOWN, { x: 0.3, y: 0.61 }],
    [`{Shift>}${ARROW_RIGHT}{/Shift}`, { x: 0.4, y: 0.6 }],
    [HOME, FOCAL_POINT_CENTRE],
  ])('moves the point with %s', async (keys, point) => {
    setup();
    thePoint().focus();

    await user.keyboard(keys);

    expect(onChange).toHaveBeenLastCalledWith(point);
  });

  it('never moves the point off the image', async () => {
    setup({ focalPoint: { x: 1, y: 0 } });
    thePoint().focus();

    await user.keyboard(`${ARROW_RIGHT}${ARROW_UP}`);

    expect(onChange).toHaveBeenLastCalledWith({ x: 1, y: 0 });
  });

  it('moves the point to where the image is pressed, then where it is dragged', async () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, MOCK_FRAME_SIZE, MOCK_FRAME_SIZE),
    );
    setup();
    const image = screen.getByTestId(FOCAL_POINT_IMAGE_TEST_ID);

    await user.pointer([
      {
        keys: '[MouseLeft>]',
        target: image,
        coords: { clientX: 50, clientY: 150 },
      },
      { target: image, coords: { clientX: 100, clientY: 20 } },
      { keys: '[/MouseLeft]', target: image },
    ]);

    expect(onChange).toHaveBeenNthCalledWith(1, { x: 0.25, y: 0.75 });
    expect(onChange).toHaveBeenLastCalledWith({ x: 0.5, y: 0.1 });
    expect(thePoint()).toHaveFocus();
  });

  it('keeps the point where it is on a read-only image', async () => {
    setup({ isReadOnly: true });
    thePoint().focus();

    const image = screen.getByTestId(FOCAL_POINT_IMAGE_TEST_ID);

    await user.keyboard(HOME);
    await user.click(image);

    expect(onChange).not.toHaveBeenCalled();
    expect(thePoint()).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
  });
});

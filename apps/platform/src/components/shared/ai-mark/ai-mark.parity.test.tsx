import { AiSpinner } from '@platform/components/shared/spinner';
import { AI_MARK_TEST_ID } from '@platform/constants/ai-mark';
import {
  AI_MARK_BOARD_PARITY_NAME as NAME,
  PARITY_BOARD,
  PARITY_BOARD_PATH,
} from '@platform/constants/parity';
import { PREVIEW_DEVICE } from '@platform/constants/preview';
import { SPINNER_TONE } from '@platform/constants/spinner';
import { boxOfText } from '@platform/testing/parity/element-box';
import { expectScreenMatchesBoard } from '@platform/testing/parity/expect-screen-matches-board';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { SIZE } from '@shinefold/config';
import type { IWithChildren } from '@shinefold/config/react';
import type { IWithClassName } from '@shinefold/config/types';
import { commands, page } from 'vitest/browser';

import { AiMark } from './ai-mark';

const BOARD = PARITY_BOARD_PATH[PARITY_BOARD.AI_MARK];
const DEVICE = PREVIEW_DEVICE.DESKTOP;
const SPECIMEN_POSITION = ['left', 'top'] as const;
const MOCK_WORD = 'Suggest';
const MOCK_SPINNER_LABEL = 'Writing';

const MARK_TONES = [
  { name: NAME.MARK_TEXT, tone: SPINNER_TONE.TEXT },
  { name: NAME.MARK_BRAND, tone: SPINNER_TONE.BRAND },
  { name: NAME.MARK_ON_DARK, tone: SPINNER_TONE.ON_BRAND },
] as const;

const MARK_SIZES = [
  { name: NAME.MARK_14, size: SIZE.XS },
  { name: NAME.MARK_16, size: SIZE.SM },
  { name: NAME.MARK_20, size: SIZE.MD },
  { name: NAME.MARK_24, size: SIZE.LG },
  { name: NAME.MARK_48, size: SIZE.XL },
] as const;

const SPINNER_SIZES = [
  { name: NAME.SPINNER_14, size: SIZE.SM },
  { name: NAME.SPINNER_18, size: SIZE.MD },
  { name: NAME.SPINNER_24, size: SIZE.LG },
] as const;

const SWAPS = [
  { markSize: SIZE.XS, spinnerSize: SIZE.SM },
  { markSize: SIZE.LG, spinnerSize: SIZE.LG },
] as const;

type TSpecimenProps = IWithChildren &
  IWithClassName & {
    name: string;
  };

const Specimen = ({ name, className, children }: TSpecimenProps) => (
  <div role="group" aria-label={name} className={className}>
    {children}
  </div>
);

const markIn = (name: string) =>
  page.getByRole('group', { name }).getByTestId(AI_MARK_TEST_ID);

const specimenElement = (name: string, locator = markIn(name)) => ({
  name,
  locator,
  skipped: SPECIMEN_POSITION,
});

const spinnerAnimations = () =>
  page
    .getByRole('status', { name: MOCK_SPINNER_LABEL })
    .element()
    .getAnimations({ subtree: true });

describe(`<${AiMark.name}/> against the AiMark board`, () => {
  afterEach(async () => {
    await commands.emulateReducedMotion(false);
  });

  it('matches the board’s mark in each tone at 48', async () => {
    await renderScreen(
      <div className="text-platform-text">
        {MARK_TONES.map(({ name, tone }) => (
          <Specimen
            key={name}
            name={name}
            className={
              tone === SPINNER_TONE.ON_BRAND
                ? 'text-platform-spinner-on-brand-unlit'
                : undefined
            }
          >
            <AiMark size={SIZE.XL} tone={tone} />
          </Specimen>
        ))}
      </div>,
      DEVICE,
    );

    await expectScreenMatchesBoard({
      board: BOARD,
      device: DEVICE,
      elements: MARK_TONES.map(({ name }) => specimenElement(name)),
    });
  });

  it('matches the board’s mark at each size', async () => {
    await renderScreen(
      <div className="text-platform-text">
        {MARK_SIZES.map(({ name, size }) => (
          <Specimen key={name} name={name}>
            <AiMark size={size} />
          </Specimen>
        ))}
      </div>,
      DEVICE,
    );

    await expectScreenMatchesBoard({
      board: BOARD,
      device: DEVICE,
      elements: MARK_SIZES.map(({ name }) => specimenElement(name)),
    });
  });

  it('matches the board’s AI spinner at each size', async () => {
    await renderScreen(
      <div className="text-platform-text">
        {SPINNER_SIZES.map(({ name, size }) => (
          <AiSpinner key={name} label={name} size={size} />
        ))}
      </div>,
      DEVICE,
    );

    await expectScreenMatchesBoard({
      board: BOARD,
      device: DEVICE,
      elements: SPINNER_SIZES.map(({ name }) =>
        specimenElement(name, page.getByRole('status', { name })),
      ),
    });
  });

  it.each(SWAPS)(
    'keeps the word beside it in place when a $markSize mark becomes a $spinnerSize spinner',
    async ({ markSize, spinnerSize }) => {
      const row = (glyph: React.ReactNode) => (
        <span className="inline-flex items-center gap-1.5">
          {glyph}
          {MOCK_WORD}
        </span>
      );
      const { rerender } = await renderScreen(
        row(<AiMark size={markSize} />),
        DEVICE,
      );
      const before = boxOfText(MOCK_WORD);

      rerender(
        row(<AiSpinner label={MOCK_SPINNER_LABEL} size={spinnerSize} />),
      );

      expect(boxOfText(MOCK_WORD)).toStrictEqual(before);
    },
  );

  it('animates the AI spinner while motion is allowed', async () => {
    await renderScreen(<AiSpinner label={MOCK_SPINNER_LABEL} />, DEVICE);

    expect(spinnerAnimations()).not.toHaveLength(0);
  });

  it('holds the AI spinner still with reduced motion on', async () => {
    await commands.emulateReducedMotion(true);
    await renderScreen(<AiSpinner label={MOCK_SPINNER_LABEL} />, DEVICE);

    expect(spinnerAnimations()).toHaveLength(0);
  });
});

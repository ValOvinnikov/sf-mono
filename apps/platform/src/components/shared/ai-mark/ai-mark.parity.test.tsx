import { faker } from '@faker-js/faker';
import { Spinner } from '@platform/components/shared/spinner';
import type { TSpinnerVariants } from '@platform/components/shared/spinner/spinner-variants';
import { AI_MARK_TEST_ID } from '@platform/constants/ai-mark';
import { AI_MARK_BOARD_PARITY_NAME as NAME } from '@platform/constants/ai-parity';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { PARITY_BOARD, PARITY_BOARD_PATH } from '@platform/constants/parity';
import { PARITY_POSITION_PROPERTIES } from '@platform/constants/parity-properties';
import { PREVIEW_DEVICE } from '@platform/constants/preview';
import { SPINNER_TONE } from '@platform/constants/spinner';
import { boxOfText } from '@platform/testing/parity/element-box';
import { expectScreenMatchesBoard } from '@platform/testing/parity/expect-screen-matches-board';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { SIZE } from '@shinefold/config';
import type { IWithChildren } from '@shinefold/config/react';
import type { IWithClassName } from '@shinefold/config/types';
import type { ReactNode } from 'react';
import { commands, type Locator, page } from 'vitest/browser';

import { AiMark } from './ai-mark';

faker.seed(8906);

const BOARD = PARITY_BOARD_PATH[PARITY_BOARD.AI_MARK];
const DEVICE = PREVIEW_DEVICE.DESKTOP;
const MOCK_WORD = faker.lorem.word();
const MOCK_SPINNER_LABEL = faker.lorem.words(2);

const MARK_TONES = [
  { name: NAME.MARK_TEXT, tone: SPINNER_TONE.TEXT },
  { name: NAME.MARK_BRAND, tone: SPINNER_TONE.BRAND },
  { name: NAME.MARK_ON_DARK, tone: SPINNER_TONE.ON_BRAND },
] as const;

const MARK_SIZES = [
  { name: NAME.MARK_14, size: SIZE.SM },
  { name: NAME.MARK_16, size: SIZE.XS },
  { name: NAME.MARK_20, size: SIZE.XL },
  { name: NAME.MARK_24, size: SIZE.LG },
  { name: NAME.MARK_48, size: SIZE.XXL },
] as const;

const SPINNER_SIZES = [
  { name: NAME.SPINNER_14, size: SIZE.SM },
  { name: NAME.SPINNER_18, size: SIZE.MD },
  { name: NAME.SPINNER_24, size: SIZE.LG },
] as const;

const SWAP_SIZES = [SIZE.SM, SIZE.LG] as const;

type TSpecimenProps = IWithChildren &
  IWithClassName & {
    name: string;
  };

const Specimen = ({ name, className, children }: TSpecimenProps) => (
  <div role={ARIA_ROLE.GROUP} aria-label={name} className={className}>
    {children}
  </div>
);

const markIn = (name: string) =>
  page.getByRole('group', { name }).getByTestId(AI_MARK_TEST_ID);

const spinnerNamed = (name: string) => page.getByRole('status', { name });

const aiSpinner = (label: string, size?: TSpinnerVariants['size']) => (
  <Spinner label={label} size={size} tone={SPINNER_TONE.TEXT} hasSpark={true} />
);

type TBoardCase = {
  title: string;
  screen: ReactNode;
  names: readonly string[];
  locate: (name: string) => Locator;
};

const BOARD_CASES: TBoardCase[] = [
  {
    title: 'the mark in each tone at 48',
    screen: MARK_TONES.map(({ name, tone }) => (
      <Specimen
        key={name}
        name={name}
        className={
          tone === SPINNER_TONE.ON_BRAND
            ? 'text-platform-spinner-on-brand-unlit'
            : undefined
        }
      >
        <AiMark size={SIZE.XXL} tone={tone} />
      </Specimen>
    )),
    names: MARK_TONES.map(({ name }) => name),
    locate: markIn,
  },
  {
    title: 'the mark at each size',
    screen: MARK_SIZES.map(({ name, size }) => (
      <Specimen key={name} name={name}>
        <AiMark size={size} />
      </Specimen>
    )),
    names: MARK_SIZES.map(({ name }) => name),
    locate: markIn,
  },
  {
    title: 'the AI spinner at each size',
    screen: SPINNER_SIZES.map(({ name, size }) => (
      <Spinner
        key={name}
        label={name}
        size={size}
        tone={SPINNER_TONE.TEXT}
        hasSpark={true}
      />
    )),
    names: SPINNER_SIZES.map(({ name }) => name),
    locate: spinnerNamed,
  },
];

const spinnerAnimations = () =>
  spinnerNamed(MOCK_SPINNER_LABEL).element().getAnimations({ subtree: true });

const besideWord = (glyph: ReactNode) => (
  <span className="inline-flex items-center gap-1.5">
    {glyph}
    {MOCK_WORD}
  </span>
);

describe(`<${AiMark.name}/> against the AiMark board`, () => {
  afterEach(async () => {
    await commands.emulateReducedMotion(false);
  });

  it.each(BOARD_CASES)(
    'matches the board’s $title',
    async ({ screen, names, locate }) => {
      await renderScreen(
        <div className="text-platform-text">{screen}</div>,
        DEVICE,
      );

      await expectScreenMatchesBoard({
        board: BOARD,
        device: DEVICE,
        elements: names.map((name) => ({
          name,
          locator: locate(name),
          skipped: PARITY_POSITION_PROPERTIES,
        })),
      });
    },
  );

  it.each(SWAP_SIZES)(
    'keeps the word beside it in place when the %s mark becomes the spinner',
    async (size) => {
      const { rerender } = await renderScreen(
        besideWord(<AiMark size={size} />),
        DEVICE,
      );
      const before = boxOfText(MOCK_WORD);

      rerender(besideWord(aiSpinner(MOCK_SPINNER_LABEL, size)));

      expect(boxOfText(MOCK_WORD)).toStrictEqual(before);
    },
  );

  it('animates the AI spinner while motion is allowed', async () => {
    await renderScreen(aiSpinner(MOCK_SPINNER_LABEL), DEVICE);

    expect(spinnerAnimations()).not.toHaveLength(0);
  });

  it('holds the AI spinner still with reduced motion on', async () => {
    await commands.emulateReducedMotion(true);
    await renderScreen(aiSpinner(MOCK_SPINNER_LABEL), DEVICE);

    expect(spinnerAnimations()).toHaveLength(0);
  });
});

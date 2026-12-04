import { faker } from '@faker-js/faker';
import {
  PREVIEW_DEVICE,
  type TPreviewDevice,
} from '@platform/constants/preview';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { boxOf, isOnOneLine } from '@platform/testing/parity/element-box';
import { renderScreen } from '@platform/testing/parity/render-screen';
import {
  cellWith,
  isScrolledSideways,
  rowWithText,
} from '@platform/testing/parity/table-row';
import {
  MOCK_RELEASE_LAST_TAG,
  mockComparedCommit,
} from '@platform/testing/releases/fixtures';
import { page } from 'vitest/browser';

import { ReleaseCommits } from './release-commits';

faker.seed(8735);

const MOCK_LONG_MESSAGE = `feat(platform-app): ${faker.lorem.sentence(24)}`;
const MOCK_AUTHOR = faker.person.fullName();
const MOCK_COMMIT = mockComparedCommit({
  message: MOCK_LONG_MESSAGE,
  authorName: MOCK_AUTHOR,
});
const MOCK_REGION = makeEnTranslator('releaseCommits')('ariaLabel', {
  tag: MOCK_RELEASE_LAST_TAG,
});

const renderCommits = (device: TPreviewDevice) =>
  renderScreen(
    <ReleaseCommits
      commits={[MOCK_COMMIT]}
      totalCommits={1}
      lastTag={MOCK_RELEASE_LAST_TAG}
    />,
    device,
  );

const boxesOfRow = () => {
  const row = rowWithText(MOCK_LONG_MESSAGE);
  return {
    row: boxOf(row),
    message: cellWith(MOCK_LONG_MESSAGE, MOCK_LONG_MESSAGE),
    author: cellWith(MOCK_LONG_MESSAGE, MOCK_AUTHOR),
    date: boxOf(row.getByRole('time')),
  };
};

describe(`<${ReleaseCommits.name}/> in a browser`, () => {
  it('leads a phone row with the commit message, wrapped inside the row', async () => {
    await renderCommits(PREVIEW_DEVICE.PHONE);

    const { row, message, author, date } = boxesOfRow();

    expect(author.top).toBeGreaterThanOrEqual(message.bottom);
    expect(isOnOneLine(author, date)).toBe(true);
    expect(message.right).toBeLessThanOrEqual(row.right);
    expect(isScrolledSideways(MOCK_REGION)).toBe(false);
    await page.screenshot();
  });

  it('keeps a row on one line at the desktop width', async () => {
    await renderCommits(PREVIEW_DEVICE.DESKTOP);

    const { message, author, date } = boxesOfRow();

    expect(isOnOneLine(message, author)).toBe(true);
    expect(isOnOneLine(message, date)).toBe(true);
    await page.screenshot();
  });
});

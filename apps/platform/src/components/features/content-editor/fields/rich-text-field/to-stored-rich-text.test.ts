import { faker } from '@faker-js/faker';
import { mockTextBlock } from '@platform/testing/portable-text-editor/fixtures';
import {
  RICH_TEXT_DECORATOR,
  RICH_TEXT_LIST,
} from '@shinefold/config/constants';

import { toStoredRichText } from './to-stored-rich-text';

faker.seed(8434);

describe(toStoredRichText.name, () => {
  it.each([
    { kind: 'plain', block: mockTextBlock({ text: '' }) },
    {
      kind: 'bold',
      block: mockTextBlock({ text: '', marks: [RICH_TEXT_DECORATOR.STRONG] }),
    },
    {
      kind: 'bulleted',
      block: mockTextBlock({ text: '', listItem: RICH_TEXT_LIST.BULLET }),
    },
  ])('stores an emptied $kind text as an empty list', ({ block }) => {
    const stored = toStoredRichText([block]);

    expect(stored).toEqual([]);
  });

  it('keeps a text that has words', () => {
    const blocks = [mockTextBlock()];

    const stored = toStoredRichText(blocks);

    expect(stored).toBe(blocks);
  });
});

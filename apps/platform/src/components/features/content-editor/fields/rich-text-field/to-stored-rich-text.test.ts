import { faker } from '@faker-js/faker';
import { mockTextBlock } from '@platform/testing/portable-text-editor/fixtures';
import { RICH_TEXT_DECORATOR } from '@shinefold/config/constants';

import { toStoredRichText } from './to-stored-rich-text';

faker.seed(8434);

describe(toStoredRichText.name, () => {
  it('stores an emptied text as an empty list', () => {
    const stored = toStoredRichText([
      mockTextBlock({ text: '', marks: [RICH_TEXT_DECORATOR.STRONG] }),
    ]);

    expect(stored).toEqual([]);
  });

  it('keeps a text that has words', () => {
    const blocks = [mockTextBlock()];

    const stored = toStoredRichText(blocks);

    expect(stored).toBe(blocks);
  });
});

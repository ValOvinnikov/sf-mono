import { faker } from '@faker-js/faker';
import { mockTextBlock } from '@platform/testing/portable-text-editor/fixtures';
import {
  RICH_TEXT_DECORATOR,
  RICH_TEXT_LIST,
} from '@shinefold/config/constants';

import { isTextlessPortableTextValue } from './is-textless-portable-text-value';

faker.seed(8434);

describe(isTextlessPortableTextValue, () => {
  it.each([
    { kind: 'no', blocks: [] },
    { kind: 'a plain empty', blocks: [mockTextBlock({ text: '' })] },
    {
      kind: 'an empty bold',
      blocks: [
        mockTextBlock({ text: '', marks: [RICH_TEXT_DECORATOR.STRONG] }),
      ],
    },
    {
      kind: 'an empty bulleted',
      blocks: [mockTextBlock({ text: '', listItem: RICH_TEXT_LIST.BULLET })],
    },
  ])('treats $kind text block as textless', ({ blocks }) => {
    expect(isTextlessPortableTextValue(blocks)).toBe(true);
  });

  it.each([
    { kind: 'a block with words', blocks: [mockTextBlock()] },
    {
      kind: 'two empty blocks',
      blocks: [mockTextBlock({ text: '' }), mockTextBlock({ text: '' })],
    },
  ])('keeps $kind as text', ({ blocks }) => {
    expect(isTextlessPortableTextValue(blocks)).toBe(false);
  });
});

import { RICH_TEXT_STYLE } from '@shinefold/config/constants';
import type { TRawPersonProfile } from '@shinefold/service/shared/transformers/person/to-person-profile';

type TRawPersonBioBlock = NonNullable<TRawPersonProfile['bio']>[number];

export function mockRawParagraphTextBlock<
  T extends { _type: 'block'; _key: string },
>(overrides: Partial<T> & { text?: string } = {}): T {
  const { text = 'Hi.', ...rest } = overrides;

  return {
    _type: 'block',
    _key: 'block-1',
    style: RICH_TEXT_STYLE.NORMAL,
    children: [{ _type: 'span', _key: 'span-1', text }],
    markDefs: null,
    ...rest,
  } as unknown as T;
}

export function mockRawPersonBioBlock(
  overrides: Partial<TRawPersonBioBlock> & { text?: string } = {},
): TRawPersonBioBlock {
  return mockRawParagraphTextBlock<TRawPersonBioBlock>(overrides);
}

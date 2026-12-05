import { faker } from '@faker-js/faker';

import { resolveDraftHeadingBlock } from './resolve-draft-heading-block';

faker.seed(9009);

const MOCK_HEADING = faker.lorem.words(3);
const MOCK_SUPPORTING_TEXT = faker.lorem.sentence();

describe(resolveDraftHeadingBlock, () => {
  it('maps an authored heading block on a published read', () => {
    expect(
      resolveDraftHeadingBlock(
        { heading: MOCK_HEADING, supportingText: MOCK_SUPPORTING_TEXT },
        false,
      ),
    ).toEqual({ heading: MOCK_HEADING, supportingText: MOCK_SUPPORTING_TEXT });
  });

  it.each([
    ['no heading block', null],
    [
      'a supporting text but no heading',
      { heading: null, supportingText: MOCK_SUPPORTING_TEXT },
    ],
  ])('throws on a published read with %s', (_, raw) => {
    expect(() => resolveDraftHeadingBlock(raw, false)).toThrow();
  });

  it('maps a draft with a supporting text but no heading to an empty heading', () => {
    expect(
      resolveDraftHeadingBlock(
        { heading: null, supportingText: MOCK_SUPPORTING_TEXT },
        true,
      ),
    ).toEqual({ heading: '', supportingText: MOCK_SUPPORTING_TEXT });
  });
});

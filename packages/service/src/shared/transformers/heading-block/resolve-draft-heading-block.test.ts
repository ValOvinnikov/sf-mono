import { faker } from '@faker-js/faker';
import {
  MOCK_DRAFT_READ,
  MOCK_PUBLISHED_READ,
} from '@shinefold/service/testing/shared/draft-read';

import { resolveDraftHeadingBlock } from './resolve-draft-heading-block';

faker.seed(9009);

const MOCK_HEADING = faker.lorem.words(3);
const MOCK_SUPPORTING_TEXT = faker.lorem.sentence();

describe(resolveDraftHeadingBlock, () => {
  it('maps an authored heading block on a published read', () => {
    expect(
      resolveDraftHeadingBlock(
        { heading: MOCK_HEADING, supportingText: MOCK_SUPPORTING_TEXT },
        MOCK_PUBLISHED_READ,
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
    expect(() => resolveDraftHeadingBlock(raw, MOCK_PUBLISHED_READ)).toThrow();
  });

  it('maps a draft with a supporting text but no heading to an empty heading', () => {
    expect(
      resolveDraftHeadingBlock(
        { heading: null, supportingText: MOCK_SUPPORTING_TEXT },
        MOCK_DRAFT_READ,
      ),
    ).toEqual({ heading: '', supportingText: MOCK_SUPPORTING_TEXT });
  });
});

import { faker } from '@faker-js/faker';
import { mockRuleScope } from '@shinefold/config/testing/content-model/content-value';

import { checkEmbedUrl } from './embed-url';

faker.seed(8368);

const MOCK_HOST = faker.internet.domainName();
const MOCK_YOUTUBE_ID = faker.string.alphanumeric(11);

describe(checkEmbedUrl, () => {
  it('reports a link no provider embeds, naming its host', () => {
    expect(
      checkEmbedUrl(mockRuleScope({ value: `https://${MOCK_HOST}/` })),
    ).toEqual([{ params: { host: MOCK_HOST } }]);
  });

  it('reports text that is not a link, with no host', () => {
    expect(checkEmbedUrl(mockRuleScope({ value: MOCK_YOUTUBE_ID }))).toEqual([
      { params: {} },
    ]);
  });

  it.each([
    { case: 'a provider link', value: `https://youtu.be/${MOCK_YOUTUBE_ID}` },
    { case: 'an empty value', value: '' },
    { case: 'an unset value', value: undefined },
  ])('passes $case', ({ value }) => {
    expect(checkEmbedUrl(mockRuleScope({ value }))).toEqual([]);
  });
});

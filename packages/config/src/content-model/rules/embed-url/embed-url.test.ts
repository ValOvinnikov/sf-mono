import { faker } from '@faker-js/faker';
import { mockRuleScope } from '@shinefold/config/testing/content-model/content-value';

import { checkEmbedUrl } from './embed-url';

faker.seed(8368);

const MOCK_HOST = faker.internet.domainName();
const MOCK_YOUTUBE_ID = faker.string.alphanumeric(11);

describe(checkEmbedUrl, () => {
  it.each([
    {
      case: 'a link no provider embeds, naming its host',
      value: `https://${MOCK_HOST}/`,
      params: { host: MOCK_HOST },
    },
    {
      case: 'text that is not a link, with no host',
      value: MOCK_YOUTUBE_ID,
      params: {},
    },
    { case: 'a link that names no host', value: 'mailto:', params: {} },
  ])('reports $case', ({ value, params }) => {
    expect(checkEmbedUrl(mockRuleScope({ value }))).toEqual([{ params }]);
  });

  it.each([
    { case: 'a provider link', value: `https://youtu.be/${MOCK_YOUTUBE_ID}` },
    { case: 'an empty value', value: '' },
    { case: 'an unset value', value: undefined },
  ])('passes $case', ({ value }) => {
    expect(checkEmbedUrl(mockRuleScope({ value }))).toEqual([]);
  });
});

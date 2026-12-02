import { toUrlPathname } from './to-url-pathname';

const MOCK_PATH = '/blog/a-post';
const MOCK_QUERY = '?page=2#top';

describe(toUrlPathname, () => {
  it('reads the path of an absolute URL', () => {
    expect(toUrlPathname(`https://example.com${MOCK_PATH}${MOCK_QUERY}`)).toBe(
      MOCK_PATH,
    );
  });

  it('reads the path of a site-relative URL', () => {
    expect(toUrlPathname(`${MOCK_PATH}${MOCK_QUERY}`)).toBe(MOCK_PATH);
  });
});

import { mockMediaTile } from '@platform/testing/media/fixtures';
import { MAX_LIST_SEARCH_LENGTH } from '@platform/utils/list-search-param/list-search-param';
import { MEDIA_SORT } from '@shinefold/config/constants';
import { fromEntries } from 'remeda';

import { mediaListHref, parseMediaListQuery } from './media-list-query';

const BASE_PATH = '/dashboard/content/media';
const SEARCH = 'harbour';
const PAGE = 3;
const { id: IMAGE_ID } = mockMediaTile();

describe(parseMediaListQuery, () => {
  it('reads the search, sort, page and open image', () => {
    expect(
      parseMediaListQuery({
        search: ` ${SEARCH} `,
        sort: MEDIA_SORT.LARGEST,
        page: String(PAGE),
        image: IMAGE_ID,
      }),
    ).toEqual({
      search: SEARCH,
      sort: MEDIA_SORT.LARGEST,
      page: PAGE,
      image: IMAGE_ID,
    });
  });

  it('falls back to the newest first page with no search or image', () => {
    expect(
      parseMediaListQuery({ sort: SEARCH, page: SEARCH, image: ' ' }),
    ).toEqual({
      search: '',
      sort: MEDIA_SORT.NEWEST,
      page: 1,
      image: undefined,
    });
  });

  it('cuts a long search down to the longest one it keeps', () => {
    const { search } = parseMediaListQuery({
      search: SEARCH.repeat(MAX_LIST_SEARCH_LENGTH),
    });

    expect(search).toHaveLength(MAX_LIST_SEARCH_LENGTH);
  });
});

describe(mediaListHref, () => {
  it('is the bare path for the default list', () => {
    expect(mediaListHref(BASE_PATH)).toBe(BASE_PATH);
  });

  it('keeps every chosen part of the list in the address', () => {
    const href = mediaListHref(BASE_PATH, {
      search: SEARCH,
      sort: MEDIA_SORT.NAME,
      page: PAGE,
      image: IMAGE_ID,
    });

    const [path, query] = href.split('?');

    expect(path).toBe(BASE_PATH);
    expect(
      parseMediaListQuery(fromEntries([...new URLSearchParams(query)])),
    ).toEqual({
      search: SEARCH,
      sort: MEDIA_SORT.NAME,
      page: PAGE,
      image: IMAGE_ID,
    });
  });
});

import {
  MOCK_MEDIA_BASE_PATH,
  MOCK_MEDIA_SEARCH,
  mockMediaListQuery,
  mockMediaTile,
} from '@platform/testing/media/fixtures';
import { MAX_LIST_SEARCH_LENGTH } from '@platform/utils/list-search-param/list-search-param';
import { MEDIA_SORT, MEDIA_USAGE } from '@shinefold/config/constants';
import { fromEntries } from 'remeda';

import { mediaListHref, parseMediaListQuery } from './media-list-query';

const MOCK_PAGE = 3;
const { id: MOCK_IMAGE_ID } = mockMediaTile();
const MOCK_CHOSEN_LIST = mockMediaListQuery({
  search: MOCK_MEDIA_SEARCH,
  sort: MEDIA_SORT.NAME,
  usage: MEDIA_USAGE.UNUSED,
  page: MOCK_PAGE,
  image: MOCK_IMAGE_ID,
});

describe(parseMediaListQuery, () => {
  it('reads the search, sort, usage, page and open image', () => {
    const query = parseMediaListQuery({
      search: ` ${MOCK_MEDIA_SEARCH} `,
      sort: MEDIA_SORT.NAME,
      usage: MEDIA_USAGE.UNUSED,
      page: String(MOCK_PAGE),
      image: MOCK_IMAGE_ID,
    });

    expect(query).toEqual(MOCK_CHOSEN_LIST);
  });

  it('falls back to every image, newest first, with no search or image', () => {
    const query = parseMediaListQuery({
      sort: MOCK_MEDIA_SEARCH,
      usage: MOCK_MEDIA_SEARCH,
      page: MOCK_MEDIA_SEARCH,
      image: ' ',
    });

    expect(query).toEqual(mockMediaListQuery({ image: undefined }));
  });

  it('cuts a long search down to the longest one it keeps', () => {
    const { search } = parseMediaListQuery({
      search: MOCK_MEDIA_SEARCH.repeat(MAX_LIST_SEARCH_LENGTH),
    });

    expect(search).toHaveLength(MAX_LIST_SEARCH_LENGTH);
  });
});

describe(mediaListHref, () => {
  it('is the bare path for the default list', () => {
    expect(mediaListHref(MOCK_MEDIA_BASE_PATH)).toBe(MOCK_MEDIA_BASE_PATH);
  });

  it('keeps every chosen part of the list in the address', () => {
    const [path, query] = mediaListHref(
      MOCK_MEDIA_BASE_PATH,
      MOCK_CHOSEN_LIST,
    ).split('?');

    expect(path).toBe(MOCK_MEDIA_BASE_PATH);
    expect(
      parseMediaListQuery(fromEntries([...new URLSearchParams(query)])),
    ).toEqual(MOCK_CHOSEN_LIST);
  });
});

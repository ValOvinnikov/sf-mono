import { routes } from '@shinefold/config/routes';

import { POST_PAGE_TYPE } from '@shinefold/config/constants';

type TPaginatedRoute = (page: number) => string;

type TSlugPageRoute = {
  pageType: string;
  toPath: (slug: string, page?: number) => string;
  isPaginated: boolean;
};

export const FIXED_PAGE_PATHS: readonly string[] = [
  routes.home(),
  routes.blogIndex(),
  routes.topics(),
  routes.tags(),
  routes.account(),
  routes.bookmarks(),
];

export const PAGINATED_INDEX_ROUTES: readonly TPaginatedRoute[] = [
  routes.blogIndex,
];

export const SLUG_PAGE_ROUTES: readonly TSlugPageRoute[] = [
  { pageType: POST_PAGE_TYPE, toPath: routes.post, isPaginated: false },
  { pageType: 'page_topic', toPath: routes.topic, isPaginated: true },
  { pageType: 'page_tag', toPath: routes.tag, isPaginated: true },
];

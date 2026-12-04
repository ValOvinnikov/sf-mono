import { faker } from '@faker-js/faker';
import { SITE_MESSAGES } from '@shinefold/config';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config/constants';
import { service } from '@shinefold/service';
import { errorResult, okResult } from '@shinefold/utils';
import { POST_LOG } from '@web/constants/post';
import { isCapabilityEnabled } from '@web/server/settings-features/is-capability-enabled/is-capability-enabled';
import { isReaderAccountFeatureEnabled } from '@web/server/settings-features/is-reader-account-enabled/is-reader-account-enabled';
import {
  customRenderServerAsync,
  screen,
  within,
} from '@web/testing/custom-render';
import {
  MOCK_POST_DETAIL,
  MOCK_POST_DETAIL_BODY_TEXT,
  MOCK_POST_DETAIL_TOPIC,
} from '@web/testing/pages/blog-post-page/fixtures';
import { MOCK_ERROR } from '@web/testing/shared/error/fixtures';
import {
  MOCK_HERO_STUB_TEST_ID,
  mockModule,
} from '@web/testing/shared/module-renderer-contract/fixtures';
import {
  MOCK_TENANT_NAME,
  MOCK_TENANT_SANITY_CONTEXT,
} from '@web/testing/shared/tenant/fixtures';
import { logger } from '@web/utils/logger/logger';
import { notFound } from 'next/navigation';

import { BlogPostPage } from './blog-post-page';

faker.seed(5776);

vi.mock('@web/server/request-context/request-context');

vi.mock('@web/server/tenant/request-tenant/request-tenant');

vi.mock('@web/server/site-config/get-brand-name/get-brand-name');

vi.mock('@shinefold/service', async (importOriginal) => {
  const actual = await importOriginal<object>();
  return {
    ...actual,
    service: {
      pages: { post: { v1: { getPost: vi.fn() } } },
    },
  };
});

vi.mock(
  '@web/server/settings-features/is-capability-enabled/is-capability-enabled',
  () => ({
    isCapabilityEnabled: vi.fn(),
  }),
);

vi.mock(
  '@web/server/settings-features/is-reader-account-enabled/is-reader-account-enabled',
);

vi.mock('@web/server/bookmarks/bookmark-actions/bookmark-actions', () => ({
  getBookmarkStatus: vi.fn(),
  setBookmarkStatus: vi.fn(),
}));

vi.mock('@web/server/settings-features/is-module-entitled/is-module-entitled');

vi.mock('@web/modules/hero-blog/hero-blog-module');

const getPostMock = vi.mocked(service.pages.post.v1.getPost);

const MOCK_MISSING_SLUG = faker.lorem.slug();
const MOCK_TEMPLATE_HERO = mockModule('module_heroBlog');
const setup = customRenderServerAsync(BlogPostPage, {
  slug: MOCK_POST_DETAIL.slug,
});

describe(`<${BlogPostPage.name}/>`, () => {
  beforeEach(() => {
    getPostMock.mockResolvedValue(
      okResult({ ...MOCK_POST_DETAIL, modules: [] }),
    );
    vi.mocked(isCapabilityEnabled).mockResolvedValue(false);
    vi.mocked(isReaderAccountFeatureEnabled).mockResolvedValue(false);
  });

  describe('with the default post', () => {
    beforeEach(async () => {
      await setup();
    });

    it('fetches the post for the given slug with the tenant context', () => {
      expect(getPostMock).toHaveBeenCalledWith(
        MOCK_POST_DETAIL.slug,
        MOCK_TENANT_SANITY_CONTEXT,
      );
    });

    it('renders the breadcrumb trail outside main', () => {
      const breadcrumbs = screen.getByRole('navigation', {
        name: SITE_MESSAGES.breadcrumbs.ariaLabel,
      });
      const brandLink = within(breadcrumbs).getByRole('link', {
        name: MOCK_TENANT_NAME,
      });
      const topicLink = within(breadcrumbs).getByRole('link', {
        name: MOCK_POST_DETAIL_TOPIC.title,
      });
      const main = screen.getByRole('main');

      expect(brandLink).toBeVisible();
      expect(topicLink).toBeVisible();
      expect(main).not.toContainElement(breadcrumbs);
    });

    it('renders the post article inside main', () => {
      const main = screen.getByRole('main');
      const titleHeading = within(main).getByRole('heading', {
        level: 1,
        name: MOCK_POST_DETAIL.title,
      });
      const bodyText = within(main).getByText(MOCK_POST_DETAIL_BODY_TEXT);

      expect(titleHeading).toBeVisible();
      expect(bodyText).toBeVisible();
    });

    it('renders exactly one h1, from the post', () => {
      const h1Headings = screen.getAllByRole('heading', { level: 1 });
      const titleHeading = screen.getByRole('heading', {
        level: 1,
        name: MOCK_POST_DETAIL.title,
      });

      expect(h1Headings).toHaveLength(1);
      expect(titleHeading).toBeVisible();
    });

    it('renders no hero when the post template has none', () => {
      const hero = screen.queryByTestId(MOCK_HERO_STUB_TEST_ID);

      expect(hero).not.toBeInTheDocument();
    });
  });

  describe('with a template hero', () => {
    beforeEach(async () => {
      getPostMock.mockResolvedValue(
        okResult({
          ...MOCK_POST_DETAIL,
          hero: MOCK_TEMPLATE_HERO,
          modules: [],
        }),
      );
      await setup();
    });

    it('renders the hero inside main, above the post article', () => {
      const main = screen.getByRole('main');
      const hero = within(main).getByTestId(MOCK_HERO_STUB_TEST_ID);
      const titleHeading = within(main).getByRole('heading', {
        level: 1,
        name: MOCK_POST_DETAIL.title,
      });

      expect(hero).toHaveTextContent(MOCK_TEMPLATE_HERO.id);
      expect(hero.compareDocumentPosition(titleHeading)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });

    it('keeps the post title as the only h1 and renders the hero heading as an h2', () => {
      const h1Headings = screen.getAllByRole('heading', { level: 1 });
      const heroHeading = screen.getByRole('heading', {
        level: 2,
        name: MOCK_TEMPLATE_HERO.id,
      });

      expect(h1Headings).toHaveLength(1);
      expect(heroHeading).toBeVisible();
    });
  });

  describe('with a post whose topic is missing', () => {
    beforeEach(async () => {
      getPostMock.mockResolvedValue(
        okResult({ ...MOCK_POST_DETAIL, topic: undefined, modules: [] }),
      );
      await setup();
    });

    it('renders the post article without a topic link', () => {
      const main = screen.getByRole('main');
      const titleHeading = within(main).getByRole('heading', {
        level: 1,
        name: MOCK_POST_DETAIL.title,
      });
      const topicLink = screen.queryByRole('link', {
        name: MOCK_POST_DETAIL_TOPIC.title,
      });

      expect(titleHeading).toBeVisible();
      expect(topicLink).not.toBeInTheDocument();
    });
  });

  it('calls notFound() without logging when no page_post matches the slug', async () => {
    getPostMock.mockResolvedValueOnce(okResult());

    await expect(setup({ slug: MOCK_MISSING_SLUG })).rejects.toThrow(
      NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND,
    );

    expect(vi.mocked(notFound)).toHaveBeenCalledTimes(1);
    expect(logger.error).not.toHaveBeenCalled();
  });

  it('logs and throws to the error boundary when the fetch fails', async () => {
    getPostMock.mockResolvedValueOnce(errorResult(MOCK_ERROR));

    await expect(setup()).rejects.toBe(MOCK_ERROR);

    expect(logger.error).toHaveBeenCalledWith(POST_LOG.PAGE_FETCH_FAILED, {
      slug: MOCK_POST_DETAIL.slug,
      error: MOCK_ERROR,
    });
  });
});

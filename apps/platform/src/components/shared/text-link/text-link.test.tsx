import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { Link } from '@platform/i18n/navigation';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { customRender, screen } from '@platform/testing/custom-render';
import { adminRoutes } from '@platform/utils/routes/routes';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { TextLink } from './text-link';

vi.mock('@platform/i18n/navigation', () => ({
  Link: vi.fn(({ href, children }) => <a href={href}>{children}</a>),
}));

const faker = createMockFaker(8484);

const MOCK_LINK_TEXT = faker.lorem.word();
const MOCK_PAGE_HREF = adminRoutes.dashboardContentDocument(
  CONTENT_SECTION.PAGES,
  MOCK_CONTENT_DOCUMENT_ID,
);
const MOCK_POST_HREF = adminRoutes.dashboardContentDocument(
  CONTENT_SECTION.POSTS,
  MOCK_CONTENT_DOCUMENT_ID,
);

const setup = customRender(TextLink, {
  href: MOCK_POST_HREF,
  children: MOCK_LINK_TEXT,
});

const getLink = () => screen.getByRole('link', { name: MOCK_LINK_TEXT });

describe(`<${TextLink.name}/>`, () => {
  it('loads a page editor as a whole document', () => {
    setup({ href: MOCK_PAGE_HREF });

    expect(getLink()).toHaveAttribute('href', MOCK_PAGE_HREF);
    expect(Link).not.toHaveBeenCalled();
  });

  it('moves anywhere else in place', () => {
    setup();

    expect(getLink()).toHaveAttribute('href', MOCK_POST_HREF);
    expect(Link).toHaveBeenCalled();
  });
});

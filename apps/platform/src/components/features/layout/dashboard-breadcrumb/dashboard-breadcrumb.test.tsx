import { faker } from '@faker-js/faker';
import {
  CONTENT_SECTION,
  type TContentSection,
} from '@platform/constants/content-editor';
import { CONTENT_LANGUAGE_SEARCH_PARAM } from '@platform/constants/content-language';
import messages from '@platform/i18n/messages/en.json';
import { usePathname } from '@platform/i18n/navigation';
import {
  customRender,
  renderWithIntl,
  screen,
} from '@platform/testing/custom-render';
import { DocumentCrumbSupplier } from '@platform/testing/document-crumb/document-crumb-harness';
import { mockDashboardStudioInnerPath } from '@platform/testing/layout/fixtures';
import { mockSearchParams } from '@platform/testing/search-params';
import { adminRoutes } from '@platform/utils/routes/routes';
import { LOCALE_BCP47_TAGS } from '@shinefold/config/constants';

import { DashboardBreadcrumb } from './dashboard-breadcrumb';

vi.mock('@platform/i18n/navigation');

faker.seed(2406);

const MOCK_UNLISTED_PATHNAME = `${adminRoutes.dashboard()}/${faker.lorem.slug()}`;
const MOCK_STUDIO_SUB_PATHNAME = mockDashboardStudioInnerPath();
const MOCK_PAGES_PATHNAME = adminRoutes.dashboardContent(CONTENT_SECTION.PAGES);
const MOCK_PAGES_NAME = messages.contentEditor.sections.pages.name;
const MOCK_LINKS_NAME = messages.contentEditor.sections.links.name;
const MOCK_DOCUMENT_ID = faker.string.uuid();
const MOCK_OTHER_DOCUMENT_ID = faker.string.uuid();
const MOCK_DOCUMENT_TITLE = faker.lorem.words(3);
const MOCK_LINKS_PATHNAME = adminRoutes.dashboardContent(CONTENT_SECTION.LINKS);
const MOCK_LEFT_LIST_HREF = `${MOCK_LINKS_PATHNAME}?${faker.lorem.slug()}`;
const DUTCH_QUERY = `${CONTENT_LANGUAGE_SEARCH_PARAM.LANGUAGE}=${LOCALE_BCP47_TAGS.NL}`;

const {
  dashboardLabel,
  overview,
  look,
  features,
  voice,
  languages,
  domain,
  email,
  studio,
  contentMore: more,
} = messages.navSections;

const setup = customRender(DashboardBreadcrumb, {});

describe(`<${DashboardBreadcrumb.name}/>`, () => {
  it('shows only an unlinked Dashboard on the dashboard home route', () => {
    vi.mocked(usePathname).mockReturnValueOnce(adminRoutes.dashboard());
    setup();

    const dashboardItem = screen.getByText(dashboardLabel);
    const dashboardLink = screen.queryByRole('link', { name: dashboardLabel });
    const overviewItem = screen.queryByText(overview);

    expect(dashboardItem).toBeVisible();
    expect(dashboardLink).not.toBeInTheDocument();
    expect(overviewItem).not.toBeInTheDocument();
  });

  it('links Dashboard back home and shows Look as current on the look route', () => {
    vi.mocked(usePathname).mockReturnValueOnce(adminRoutes.dashboardLook());
    setup();

    const dashboardLink = screen.getByRole('link', { name: dashboardLabel });
    const lookItem = screen.getByText(look);

    expect(dashboardLink).toHaveAttribute('href', adminRoutes.dashboard());
    expect(lookItem).toBeVisible();
  });

  it('shows Features as current on the features route', () => {
    vi.mocked(usePathname).mockReturnValueOnce(adminRoutes.dashboardFeatures());
    setup();

    const featuresItem = screen.getByText(features);

    expect(featuresItem).toBeVisible();
  });

  it.each([
    [adminRoutes.dashboardVoice(), voice],
    [adminRoutes.dashboardLanguages(), languages],
    [adminRoutes.dashboardDomain(), domain],
    [adminRoutes.dashboardEmail(), email],
    [adminRoutes.dashboardStudio(), studio],
    [MOCK_STUDIO_SUB_PATHNAME, studio],
  ])('ends %s with its own page name, %s', (pathname, label) => {
    vi.mocked(usePathname).mockReturnValueOnce(pathname);
    setup();

    const leafItem = screen.getByText(label);
    const featuresItem = screen.queryByText(features);

    expect(leafItem).toBeVisible();
    expect(featuresItem).not.toBeInTheDocument();
  });

  it('shows no leaf on a route the nav does not list', () => {
    vi.mocked(usePathname).mockReturnValueOnce(MOCK_UNLISTED_PATHNAME);
    setup();

    const dashboardItem = screen.getByText(dashboardLabel);
    const featuresItem = screen.queryByText(features);

    expect(dashboardItem).toBeVisible();
    expect(featuresItem).not.toBeInTheDocument();
  });

  it('ends the More page with an unlinked More', () => {
    vi.mocked(usePathname).mockReturnValueOnce(
      adminRoutes.dashboardContent(CONTENT_SECTION.MORE),
    );
    setup();

    const moreItem = screen.getByText(more);
    const moreLink = screen.queryByRole('link', { name: more });

    expect(moreItem).toBeVisible();
    expect(moreLink).not.toBeInTheDocument();
  });

  it('names a content section under a linked More', () => {
    vi.mocked(usePathname).mockReturnValueOnce(
      adminRoutes.dashboardContent(CONTENT_SECTION.TOPICS),
    );
    setup();

    const moreLink = screen.getByRole('link', { name: more });
    const topicsItem = screen.getByText(
      messages.contentEditor.sections.topics.name,
    );

    expect(moreLink).toHaveAttribute(
      'href',
      adminRoutes.dashboardContent(CONTENT_SECTION.MORE),
    );
    expect(topicsItem).toBeVisible();
  });

  it('ends the Pages route with an unlinked Pages and no More', () => {
    vi.mocked(usePathname).mockReturnValueOnce(MOCK_PAGES_PATHNAME);
    setup();

    const pagesItem = screen.getByText(MOCK_PAGES_NAME);
    const pagesLink = screen.queryByRole('link', { name: MOCK_PAGES_NAME });
    const moreItem = screen.queryByText(more);

    expect(pagesItem).toBeVisible();
    expect(pagesLink).not.toBeInTheDocument();
    expect(moreItem).not.toBeInTheDocument();
  });

  it('names a sidebar content section on its own, without More', () => {
    vi.mocked(usePathname).mockReturnValueOnce(
      adminRoutes.dashboardContent(CONTENT_SECTION.POSTS),
    );
    setup();

    const postsItem = screen.getByText(
      messages.contentEditor.sections.posts.name,
    );
    const moreItem = screen.queryByText(more);

    expect(postsItem).toBeVisible();
    expect(moreItem).not.toBeInTheDocument();
  });

  describe('in a document’s editor', () => {
    const setupEditor = (
      section: TContentSection,
      listHref: string,
      openDocumentId = MOCK_DOCUMENT_ID,
    ) => {
      vi.mocked(usePathname).mockReturnValue(
        adminRoutes.dashboardContentDocument(section, openDocumentId),
      );
      renderWithIntl(
        <>
          <DocumentCrumbSupplier
            documentId={MOCK_DOCUMENT_ID}
            title={MOCK_DOCUMENT_TITLE}
            listHref={listHref}
          />
          <DashboardBreadcrumb />
        </>,
      );
    };

    it('links More and the list it was opened from, then names the document', () => {
      setupEditor(CONTENT_SECTION.LINKS, MOCK_LEFT_LIST_HREF);

      const moreLink = screen.getByRole('link', { name: more });
      const linksLink = screen.getByRole('link', { name: MOCK_LINKS_NAME });
      const documentItem = screen.getByText(MOCK_DOCUMENT_TITLE);

      expect(moreLink).toBeVisible();
      expect(linksLink).toHaveAttribute('href', MOCK_LEFT_LIST_HREF);
      expect(documentItem).toBeVisible();
    });

    it('links Pages to its tree without More', () => {
      setupEditor(CONTENT_SECTION.PAGES, MOCK_PAGES_PATHNAME);

      const pagesLink = screen.getByRole('link', { name: MOCK_PAGES_NAME });
      const documentItem = screen.getByText(MOCK_DOCUMENT_TITLE);
      const moreItem = screen.queryByText(more);

      expect(pagesLink).toHaveAttribute('href', MOCK_PAGES_PATHNAME);
      expect(documentItem).toBeVisible();
      expect(moreItem).not.toBeInTheDocument();
    });

    it('keeps the chosen language on More and the list', () => {
      mockSearchParams(DUTCH_QUERY);
      setupEditor(CONTENT_SECTION.LINKS, MOCK_LINKS_PATHNAME);

      const moreLink = screen.getByRole('link', { name: more });
      const linksLink = screen.getByRole('link', { name: MOCK_LINKS_NAME });

      expect(moreLink).toHaveAttribute(
        'href',
        `${adminRoutes.dashboardContent(CONTENT_SECTION.MORE)}?${DUTCH_QUERY}`,
      );
      expect(linksLink).toHaveAttribute(
        'href',
        `${MOCK_LINKS_PATHNAME}?${DUTCH_QUERY}`,
      );
    });

    it('ignores a crumb another document left behind', () => {
      setupEditor(
        CONTENT_SECTION.LINKS,
        MOCK_LEFT_LIST_HREF,
        MOCK_OTHER_DOCUMENT_ID,
      );

      const documentItem = screen.queryByText(MOCK_DOCUMENT_TITLE);

      expect(documentItem).not.toBeInTheDocument();
    });
  });
});

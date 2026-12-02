import { CONTENT_SECTION } from '@platform/constants/content-editor';
import messages from '@platform/i18n/messages/en.json';
import { customRender, screen, within } from '@platform/testing/custom-render';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { adminRoutes } from '@platform/utils/routes/routes';

import { ContentMoreView } from './content-more-view';

const { moreTitle, sections } = messages.contentEditor;

const MORE_PAGE_SECTIONS = [
  CONTENT_SECTION.TOPICS,
  CONTENT_SECTION.TAGS,
  CONTENT_SECTION.PEOPLE,
  CONTENT_SECTION.REUSABLE_BLOCKS,
  CONTENT_SECTION.LINKS,
  CONTENT_SECTION.SITE_DETAILS,
  CONTENT_SECTION.TRASH,
];

const setup = customRender(ContentMoreView, {
  sectionHref: (section) => adminRoutes.tenantContent(MOCK_TENANT_ID, section),
});

describe(`<${ContentMoreView.name}/>`, () => {
  beforeEach(() => {
    setup();
  });

  it('titles the page More content', () => {
    const heading = screen.getByRole('heading', { level: 1, name: moreTitle });

    expect(heading).toBeVisible();
  });

  it('lists every section in order, each linked to its own page', () => {
    const links = screen.getAllByRole('link');

    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      MORE_PAGE_SECTIONS.map((section) =>
        adminRoutes.tenantContent(MOCK_TENANT_ID, section),
      ),
    );
  });

  it.each(MORE_PAGE_SECTIONS)(
    'names and describes %s in its link',
    (section) => {
      const { name, description } = sections[section];

      const link = screen.getByRole('link', {
        name: new RegExp(`^${name}`),
      });
      const linkDescription = within(link).getByText(description);

      expect(link).toHaveAttribute(
        'href',
        adminRoutes.tenantContent(MOCK_TENANT_ID, section),
      );
      expect(linkDescription).toBeVisible();
    },
  );
});

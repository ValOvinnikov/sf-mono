import type { TContentSection } from '@platform/constants/content-editor';
import { MORE_CONTENT_SECTIONS } from '@platform/constants/content-nav';
import { ICON_TEST_ID } from '@platform/constants/icon';
import messages from '@platform/i18n/messages/en.json';
import { customRender, screen, within } from '@platform/testing/custom-render';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { adminRoutes } from '@platform/utils/routes/routes';

import { ContentMoreView } from './content-more-view';

const { moreTitle, moreDescription, sections } = messages.contentEditor;

const sectionHref = vi.fn((section: TContentSection) =>
  adminRoutes.tenantContent(MOCK_TENANT_ID, section),
);

const setup = customRender(ContentMoreView, { sectionHref });

describe(`<${ContentMoreView.name}/>`, () => {
  beforeEach(() => {
    setup();
  });

  it('titles the page More', () => {
    const heading = screen.getByRole('heading', { level: 1, name: moreTitle });

    expect(heading).toBeVisible();
  });

  it('describes what the page holds', () => {
    const description = screen.getByText(moreDescription);

    expect(description).toBeVisible();
  });

  it('links every section in order to its own page', () => {
    const links = screen.getAllByRole('link');

    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      MORE_CONTENT_SECTIONS.map(sectionHref),
    );
  });

  it.each(MORE_CONTENT_SECTIONS)(
    'names and describes %s in its link',
    (section) => {
      const { name, description } = sections[section];

      const link = screen.getByRole('link', { name: new RegExp(`^${name}`) });
      const linkDescription = within(link).getByText(description);

      expect(linkDescription).toBeVisible();
    },
  );

  it('marks every section with an icon beside its chevron', () => {
    const rows = screen.getAllByRole('listitem');

    rows.forEach((row) => {
      const icons = within(row).getAllByTestId(ICON_TEST_ID);

      expect(icons).toHaveLength(2);
    });
  });
});

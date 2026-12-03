import { faker } from '@faker-js/faker';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { Link } from '@platform/i18n/navigation';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { customRender, screen } from '@platform/testing/custom-render';
import { adminRoutes } from '@platform/utils/routes/routes';

import { LinkButton } from './link-button';

vi.mock('@platform/i18n/navigation', () => ({
  Link: vi.fn(({ href, children, ...rest }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  )),
}));

faker.seed(5995);

const MOCK_LABEL = faker.lorem.words(2);
const MOCK_ARIA_LABEL = faker.lorem.words(3);

const setup = customRender(LinkButton, {
  href: adminRoutes.tenants(),
  children: MOCK_LABEL,
});

describe(`<${LinkButton.name}/>`, () => {
  it('moves to the given href in place', () => {
    setup();

    const link = screen.getByRole('link', { name: MOCK_LABEL });

    expect(link).toHaveAttribute('href', adminRoutes.tenants());
    expect(Link).toHaveBeenCalled();
  });

  it('loads a screen that frames the site as a whole document', () => {
    const pageEditorHref = adminRoutes.dashboardContentDocument(
      CONTENT_SECTION.PAGES,
      MOCK_CONTENT_DOCUMENT_ID,
    );
    setup({ href: pageEditorHref });

    const link = screen.getByRole('link', { name: MOCK_LABEL });

    expect(link).toHaveAttribute('href', pageEditorHref);
    expect(Link).not.toHaveBeenCalled();
  });

  it('takes its accessible name from ariaLabel when given', () => {
    setup({ ariaLabel: MOCK_ARIA_LABEL });

    const link = screen.getByRole('link', { name: MOCK_ARIA_LABEL });

    expect(link).toBeVisible();
  });

  it('keeps a decorative arrow out of the accessible name', () => {
    setup({ hasArrow: true });

    const link = screen.getByRole('link', { name: MOCK_LABEL });

    expect(link).toBeVisible();
  });
});

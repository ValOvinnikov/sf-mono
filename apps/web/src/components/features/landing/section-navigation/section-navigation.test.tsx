import { faker } from '@faker-js/faker';
import { routes, SITE_MESSAGES } from '@shinefold/config';
import { ARIA_CURRENT } from '@shinefold/ui/testing/aria';
import { customRender, screen } from '@web/testing/custom-render';
import {
  mockGroupedLandingSectionNavigation,
  mockLandingSectionNavigation,
  MOCK_SECTION_FAQ_PATH,
  MOCK_SECTION_FAQ_TITLE,
  MOCK_SECTION_PRICING_PATH,
  MOCK_SECTION_PRICING_PLANS_PATH,
  MOCK_SECTION_PRICING_PLANS_TITLE,
  MOCK_SECTION_PRICING_TIERS_PATH,
  MOCK_SECTION_PRICING_TIERS_TITLE,
  MOCK_SECTION_PRICING_TITLE,
  MOCK_SECTION_ROOT_PATH,
  MOCK_SECTION_ROOT_TITLE,
  MOCK_SECTION_SUPPORT_CONTACT_TITLE,
  MOCK_SECTION_SUPPORT_PATH,
  MOCK_SECTION_SUPPORT_TITLE,
} from '@web/testing/pages/landing-page/fixtures';

import { SectionNavigation } from './section-navigation';

faker.seed(5776);

const {
  label: NAV_NAME,
  backTo: BACK_TO_TEMPLATE,
  otherSections: OTHER_SECTIONS,
} = SITE_MESSAGES.sectionNavigation;
const MOCK_AUTHORED_TITLE = faker.lorem.words(2);
const MOCK_PARENT_TITLE = faker.lorem.words(2);
const MOCK_PARENT_PATH = faker.lorem.slug();
const BACK_LINK_NAME = BACK_TO_TEMPLATE.replace('{title}', MOCK_PARENT_TITLE);

const SECTION_LINK_TARGETS = [
  [MOCK_SECTION_ROOT_TITLE, routes.landingPage(MOCK_SECTION_ROOT_PATH)],
  [MOCK_SECTION_FAQ_TITLE, routes.landingPage(MOCK_SECTION_FAQ_PATH)],
  [MOCK_SECTION_PRICING_TITLE, routes.landingPage(MOCK_SECTION_PRICING_PATH)],
];

const MOCK_ROOT_LINK_TARGET = [
  MOCK_SECTION_ROOT_TITLE,
  routes.landingPage(MOCK_SECTION_ROOT_PATH),
];
const MOCK_FAQ_LINK_TARGET = [
  MOCK_SECTION_FAQ_TITLE,
  routes.landingPage(MOCK_SECTION_FAQ_PATH),
];
const MOCK_PRICING_LINK_TARGET = [
  MOCK_SECTION_PRICING_TITLE,
  routes.landingPage(MOCK_SECTION_PRICING_PATH),
];
const MOCK_SUPPORT_LINK_TARGET = [
  MOCK_SECTION_SUPPORT_TITLE,
  routes.landingPage(MOCK_SECTION_SUPPORT_PATH),
];

const getCurrentLinkNames = () =>
  screen
    .getAllByRole('link')
    .filter((link) => link.hasAttribute(ARIA_CURRENT))
    .map((link) => link.textContent);

const getLinkTargets = () =>
  screen
    .getAllByRole('link')
    .map((link) => [link.textContent, link.getAttribute('href')]);

const setup = customRender(SectionNavigation, {
  sectionNavigation: mockLandingSectionNavigation(),
});

describe(`<${SectionNavigation.name}/>`, () => {
  describe('on a page beneath the section root', () => {
    beforeEach(() => {
      setup();
    });

    it('labels the nav landmark with the default section label', () => {
      const nav = screen.getByRole('navigation', { name: NAV_NAME });

      expect(nav).toBeVisible();
    });

    it('links the section root first, then its pages, with no back link', () => {
      const links = getLinkTargets();

      expect(links).toEqual(SECTION_LINK_TARGETS);
    });

    it('marks the current page with aria-current="page", and no other', () => {
      const currentLink = screen.getByRole('link', {
        name: MOCK_SECTION_FAQ_TITLE,
      });
      const rootLink = screen.getByRole('link', {
        name: MOCK_SECTION_ROOT_TITLE,
      });
      const pricingLink = screen.getByRole('link', {
        name: MOCK_SECTION_PRICING_TITLE,
      });

      expect(currentLink).toHaveAttribute(ARIA_CURRENT, 'page');
      expect(rootLink).not.toHaveAttribute(ARIA_CURRENT);
      expect(pricingLink).not.toHaveAttribute(ARIA_CURRENT);
    });
  });

  describe('on the section root', () => {
    beforeEach(() => {
      setup({
        sectionNavigation: mockLandingSectionNavigation({
          root: {
            title: MOCK_SECTION_ROOT_TITLE,
            path: MOCK_SECTION_ROOT_PATH,
            isCurrent: true,
          },
          pages: [
            {
              title: MOCK_SECTION_FAQ_TITLE,
              path: MOCK_SECTION_FAQ_PATH,
              isCurrent: false,
            },
          ],
        }),
      });
    });

    it('marks the section root as the current page', () => {
      const rootLink = screen.getByRole('link', {
        name: MOCK_SECTION_ROOT_TITLE,
      });

      expect(rootLink).toHaveAttribute(ARIA_CURRENT, 'page');
    });

    it('shows the section root in the mobile selector', () => {
      const selector = screen.getByRole('button', {
        name: `${NAV_NAME} ${MOCK_SECTION_ROOT_TITLE}`,
      });

      expect(selector).toBeVisible();
    });
  });

  describe('with an authored section title', () => {
    beforeEach(() => {
      setup({
        sectionNavigation: mockLandingSectionNavigation({
          title: MOCK_AUTHORED_TITLE,
        }),
      });
    });

    it('names the nav landmark with the authored title', () => {
      const nav = screen.getByRole('navigation', { name: MOCK_AUTHORED_TITLE });

      expect(nav).toBeVisible();
    });

    it('does not fall back to the default section label', () => {
      const defaultNav = screen.queryByRole('navigation', { name: NAV_NAME });

      expect(defaultNav).not.toBeInTheDocument();
    });
  });

  describe('in a section nested inside another section', () => {
    let backLink: HTMLElement;

    beforeEach(() => {
      setup({
        sectionNavigation: mockLandingSectionNavigation({
          parentSection: { title: MOCK_PARENT_TITLE, path: MOCK_PARENT_PATH },
        }),
      });
      backLink = screen.getByRole('link', { name: BACK_LINK_NAME });
    });

    it('starts with a back link to the parent section', () => {
      const firstLink = screen.getAllByRole('link').at(0);

      expect(firstLink).toBe(backLink);
    });

    it("points the back link at the parent section's path", () => {
      expect(backLink).toHaveAttribute(
        'href',
        routes.landingPage(MOCK_PARENT_PATH),
      );
    });
  });

  describe('with sub-pages shown and the current page inside a group', () => {
    beforeEach(() => {
      setup({ sectionNavigation: mockGroupedLandingSectionNavigation() });
    });

    it('keeps the nav landmark name', () => {
      const nav = screen.getByRole('navigation', { name: NAV_NAME });

      expect(nav).toBeVisible();
    });

    it('links the heading, the group and its pages, then the other sections', () => {
      const links = getLinkTargets();

      expect(links).toEqual([
        MOCK_ROOT_LINK_TARGET,
        MOCK_PRICING_LINK_TARGET,
        [
          MOCK_SECTION_PRICING_PLANS_TITLE,
          routes.landingPage(MOCK_SECTION_PRICING_PLANS_PATH),
        ],
        [
          MOCK_SECTION_PRICING_TIERS_TITLE,
          routes.landingPage(MOCK_SECTION_PRICING_TIERS_PATH),
        ],
        MOCK_FAQ_LINK_TARGET,
        MOCK_SUPPORT_LINK_TARGET,
      ]);
    });

    it('lists the remaining children under the other sections label', () => {
      const otherSections = screen.getByRole('list', { name: OTHER_SECTIONS });

      expect(otherSections).toBeVisible();
    });

    it("shows the section's title once, as the heading", () => {
      const rootLinks = screen.getAllByRole('link', {
        name: MOCK_SECTION_ROOT_TITLE,
      });
      const heading = screen.getByRole('heading', {
        level: 2,
        name: MOCK_SECTION_ROOT_TITLE,
      });

      expect(rootLinks).toHaveLength(1);
      expect(heading).toContainElement(rootLinks[0] ?? null);
    });

    it('marks the sub-page as current and not its group', () => {
      expect(getCurrentLinkNames()).toEqual([MOCK_SECTION_PRICING_PLANS_TITLE]);
    });

    it('names the current page on the mobile selector', () => {
      const selector = screen.getByRole('button', {
        name: `${NAV_NAME} ${MOCK_SECTION_PRICING_PLANS_TITLE}`,
      });

      expect(selector).toBeVisible();
    });

    it("never lists another group's pages", () => {
      const contactLink = screen.queryByRole('link', {
        name: MOCK_SECTION_SUPPORT_CONTACT_TITLE,
      });

      expect(contactLink).not.toBeInTheDocument();
    });
  });

  describe('with sub-pages shown on a group page', () => {
    beforeEach(() => {
      setup({
        sectionNavigation: mockGroupedLandingSectionNavigation({
          currentPath: MOCK_SECTION_PRICING_PATH,
        }),
      });
    });

    it('marks the group itself as current', () => {
      expect(getCurrentLinkNames()).toEqual([MOCK_SECTION_PRICING_TITLE]);
    });

    it('still lists the other sections', () => {
      const otherSections = screen.getByRole('list', { name: OTHER_SECTIONS });

      expect(otherSections).toBeVisible();
    });
  });

  describe("with sub-pages shown on the section's top page", () => {
    beforeEach(() => {
      setup({
        sectionNavigation: mockGroupedLandingSectionNavigation({
          currentPath: MOCK_SECTION_ROOT_PATH,
        }),
      });
    });

    it('links the heading, then each child by title only', () => {
      const links = getLinkTargets();

      expect(links).toEqual([
        MOCK_ROOT_LINK_TARGET,
        MOCK_FAQ_LINK_TARGET,
        MOCK_PRICING_LINK_TARGET,
        MOCK_SUPPORT_LINK_TARGET,
      ]);
    });

    it('leaves the one list unlabelled', () => {
      const labelledList = screen.queryByRole('list', {
        name: MOCK_SECTION_ROOT_TITLE,
      });

      expect(labelledList).not.toBeInTheDocument();
    });

    it('marks the heading link as current', () => {
      expect(getCurrentLinkNames()).toEqual([MOCK_SECTION_ROOT_TITLE]);
    });

    it('names the top page on the mobile selector', () => {
      const selector = screen.getByRole('button', {
        name: `${NAV_NAME} ${MOCK_SECTION_ROOT_TITLE}`,
      });

      expect(selector).toBeVisible();
    });
  });
});

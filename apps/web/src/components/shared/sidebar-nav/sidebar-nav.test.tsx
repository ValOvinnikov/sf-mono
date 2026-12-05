import { ARIA_CURRENT } from '@shinefold/ui/testing/aria';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { customRender, fireEvent, screen } from '@web/testing/custom-render';
import { ARIA_EXPANDED } from '@web/testing/shared/aria/constants';
import { KEY_ESCAPE } from '@web/testing/shared/keyboard/constants';
import {
  MOCK_SIDEBAR_NAV_CURRENT_GROUP,
  MOCK_SIDEBAR_NAV_CURRENT_GROUP_HREF,
  MOCK_SIDEBAR_NAV_GROUP_CURRENT_ITEM,
  MOCK_SIDEBAR_NAV_GROUPS,
  MOCK_SIDEBAR_NAV_HEADING,
  MOCK_SIDEBAR_NAV_ITEMS,
  MOCK_SIDEBAR_NAV_LABELLED_GROUPS,
  MOCK_SIDEBAR_NAV_OTHER_GROUP,
  MOCK_SIDEBAR_NAV_LABEL,
  MOCK_SIDEBAR_NAV_PRICING_ITEM,
  MOCK_SIDEBAR_NAV_TRIGGER_NAME,
} from '@web/testing/shared/sidebar-nav/fixtures';

import { SidebarNav } from './sidebar-nav';

const ITEM_COUNT = MOCK_SIDEBAR_NAV_ITEMS.length;
const PRICING_LABEL = MOCK_SIDEBAR_NAV_PRICING_ITEM.label;

const setup = customRender(SidebarNav, {
  groups: MOCK_SIDEBAR_NAV_GROUPS,
  activeHref: MOCK_SIDEBAR_NAV_PRICING_ITEM.href,
  label: MOCK_SIDEBAR_NAV_LABEL,
  ariaCurrent: 'page',
});

const getMobileTrigger = () =>
  screen.getByRole('button', { name: MOCK_SIDEBAR_NAV_TRIGGER_NAME });

describe(`<${SidebarNav.name}/>`, () => {
  describe('with an active item', () => {
    let user: UserEvent;
    let trigger: HTMLElement;

    beforeEach(() => {
      user = userEvent.setup();
      setup();
      trigger = getMobileTrigger();
    });

    it('renders a single nav landmark named by its label', () => {
      const navs = screen.getAllByRole('navigation', {
        name: MOCK_SIDEBAR_NAV_LABEL,
      });

      expect(navs).toHaveLength(1);
    });

    it('labels the desktop list with a heading that names the nav landmark', () => {
      const heading = screen.getByRole('heading', {
        level: 2,
        name: MOCK_SIDEBAR_NAV_LABEL,
      });
      const nav = screen.getByRole('navigation', {
        name: MOCK_SIDEBAR_NAV_LABEL,
      });

      expect(nav).toContainElement(heading);
    });

    it('shows the active item in the mobile selector', () => {
      expect(trigger).toBeVisible();
    });

    it('renders every item as a link to its href in the desktop list, in order', () => {
      const hrefs = screen
        .getAllByRole('link')
        .map((link) => link.getAttribute('href'));

      expect(hrefs).toEqual(MOCK_SIDEBAR_NAV_ITEMS.map(({ href }) => href));
    });

    it('marks only the item whose href matches activeHref with aria-current', () => {
      const activeLink = screen.getByRole('link', { name: PRICING_LABEL });
      const currentLinks = screen
        .getAllByRole('link')
        .filter((link) => link.hasAttribute(ARIA_CURRENT));

      expect(activeLink).toHaveAttribute(ARIA_CURRENT, 'page');
      expect(currentLinks).toEqual([activeLink]);
    });

    it('starts with the mobile disclosure closed and its links hidden', () => {
      const links = screen.getAllByRole('link');

      expect(trigger).toHaveAttribute(ARIA_EXPANDED, 'false');
      expect(links).toHaveLength(ITEM_COUNT);
    });

    describe('with the mobile disclosure open', () => {
      beforeEach(async () => {
        await user.click(trigger);
      });

      it('marks the trigger expanded and exposes plain links', () => {
        const links = screen.getAllByRole('link');

        expect(trigger).toHaveAttribute(ARIA_EXPANDED, String(true));
        expect(links).toHaveLength(ITEM_COUNT * 2);
      });

      it('keeps a single heading naming the section', () => {
        const headings = screen.getAllByRole('heading', {
          level: 2,
          name: MOCK_SIDEBAR_NAV_LABEL,
        });

        expect(headings).toHaveLength(1);
      });

      it('never puts WAI-ARIA menu roles on either copy of the list', () => {
        const menu = screen.queryByRole('menu');
        const menuItem = screen.queryByRole('menuitem');

        expect(menu).not.toBeInTheDocument();
        expect(menuItem).not.toBeInTheDocument();
      });

      it('lets Tab leave the open mobile disclosure without trapping focus', async () => {
        const lastLinkInPanel = screen
          .getAllByRole('link', { name: MOCK_SIDEBAR_NAV_ITEMS.at(-1)?.label })
          .at(-1);
        for (let tabs = 0; tabs < ITEM_COUNT - 1; tabs += 1) {
          await user.tab();
        }

        expect(lastLinkInPanel).toHaveFocus();

        await user.tab();

        expect(lastLinkInPanel).not.toHaveFocus();
        expect(document.body).toHaveFocus();
      });

      it('closes the mobile disclosure on Escape', async () => {
        await user.keyboard(KEY_ESCAPE);

        const links = screen.getAllByRole('link');

        expect(trigger).toHaveAttribute(ARIA_EXPANDED, 'false');
        expect(links).toHaveLength(ITEM_COUNT);
      });

      it('closes the mobile disclosure on an outside click', async () => {
        fireEvent.mouseDown(document.body);

        const links = screen.getAllByRole('link');

        expect(trigger).toHaveAttribute(ARIA_EXPANDED, 'false');
        expect(links).toHaveLength(ITEM_COUNT);
      });

      it('closes the mobile disclosure when one of its links is clicked', async () => {
        const panelLink = screen
          .getAllByRole('link', { name: MOCK_SIDEBAR_NAV_ITEMS.at(0)?.label })
          .at(-1)!;
        await user.click(panelLink);

        const panelList = screen.getAllByRole('list', { hidden: true }).at(-1);

        expect(trigger).toHaveAttribute(ARIA_EXPANDED, 'false');
        expect(panelList).not.toBeVisible();
      });
    });
  });

  describe('with location semantics', () => {
    beforeEach(() => {
      setup({ ariaCurrent: 'location' });
    });

    it('marks the active item with aria-current="location"', () => {
      const activeLink = screen.getByRole('link', { name: PRICING_LABEL });

      expect(activeLink).toHaveAttribute(ARIA_CURRENT, 'location');
    });
  });

  describe('without a matching active item', () => {
    beforeEach(() => {
      setup({ activeHref: undefined });
    });

    it('marks no item current', () => {
      const currentLinks = screen
        .getAllByRole('link')
        .filter((link) => link.hasAttribute(ARIA_CURRENT));

      expect(currentLinks).toHaveLength(0);
    });
  });

  describe('with labelled groups and a linked heading', () => {
    const groupedLinkHrefs = [
      MOCK_SIDEBAR_NAV_HEADING.href,
      ...MOCK_SIDEBAR_NAV_LABELLED_GROUPS.flatMap(({ href, items }) => [
        ...(href ? [href] : []),
        ...items.map((item) => item.href),
      ]),
    ];
    const getCurrentLinks = () =>
      screen
        .getAllByRole('link')
        .filter((link) => link.hasAttribute(ARIA_CURRENT));

    const setupGrouped = (activeHref: string) =>
      setup({
        groups: MOCK_SIDEBAR_NAV_LABELLED_GROUPS,
        activeHref,
        heading: MOCK_SIDEBAR_NAV_HEADING,
      });

    describe('and the active item inside a group', () => {
      beforeEach(() => {
        setupGrouped(MOCK_SIDEBAR_NAV_GROUP_CURRENT_ITEM.href);
      });

      it('links the heading, then each group label and its items, in order', () => {
        const hrefs = screen
          .getAllByRole('link')
          .map((link) => link.getAttribute('href'));

        expect(hrefs).toEqual(groupedLinkHrefs);
      });

      it('names each group list by its label', () => {
        const otherList = screen.getByRole('list', {
          name: MOCK_SIDEBAR_NAV_OTHER_GROUP.label,
        });

        expect(otherList).toBeVisible();
      });

      it('marks only the active item current, not its group', () => {
        const activeLink = screen.getByRole('link', {
          name: MOCK_SIDEBAR_NAV_GROUP_CURRENT_ITEM.label,
        });

        expect(getCurrentLinks()).toEqual([activeLink]);
      });

      it('names the active item on the mobile selector', () => {
        const trigger = screen.getByRole('button', {
          name: `${MOCK_SIDEBAR_NAV_LABEL} ${MOCK_SIDEBAR_NAV_GROUP_CURRENT_ITEM.label}`,
        });

        expect(trigger).toBeVisible();
      });
    });

    describe("and the active item is a group's own page", () => {
      beforeEach(() => {
        setupGrouped(MOCK_SIDEBAR_NAV_CURRENT_GROUP_HREF);
      });

      it("marks the group's label link current", () => {
        const groupLink = screen.getByRole('link', {
          name: MOCK_SIDEBAR_NAV_CURRENT_GROUP.label,
        });

        expect(getCurrentLinks()).toEqual([groupLink]);
      });
    });

    describe('and the active item is the heading', () => {
      beforeEach(() => {
        setupGrouped(MOCK_SIDEBAR_NAV_HEADING.href);
      });

      it('marks the heading link current', () => {
        const heading = screen.getByRole('heading', {
          level: 2,
          name: MOCK_SIDEBAR_NAV_HEADING.label,
        });
        const headingLink = screen.getByRole('link', {
          name: MOCK_SIDEBAR_NAV_HEADING.label,
        });

        expect(heading).toContainElement(headingLink);
        expect(getCurrentLinks()).toEqual([headingLink]);
      });

      it('keeps the label as the nav landmark name', () => {
        const nav = screen.getByRole('navigation', {
          name: MOCK_SIDEBAR_NAV_LABEL,
        });

        expect(nav).toBeVisible();
      });
    });
  });
});

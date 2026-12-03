import { faker } from '@faker-js/faker';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import {
  EDIT_PREVIEW_VIEWS,
  POST_DETAILS_VIEWS,
  type TView,
  VIEW_TABS_VARIANT,
} from '@platform/constants/view-tabs';
import messages from '@platform/i18n/messages/en.json';
import {
  customRender,
  renderHookWithIntl,
  screen,
  within,
} from '@platform/testing/custom-render';
import { stubLgUpWindow } from '@platform/testing/match-media';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { useViewTabs } from './use-view-tabs';
import { ViewTabs } from './view-tabs';

faker.seed(6389);

const COPY = messages.viewTabs;
const [EDIT_VIEW, PREVIEW_VIEW] = EDIT_PREVIEW_VIEWS;
const [POST_VIEW, DETAILS_VIEW] = POST_DETAILS_VIEWS;
const MOCK_NAME = faker.lorem.words(2);

const mockTabs = (views: readonly TView[]) =>
  views.map((view) => ({
    view,
    tab: faker.string.alpha(8),
    panel: faker.string.alpha(8),
  }));

const setup = customRender(ViewTabs, {
  value: EDIT_VIEW,
  onChange: vi.fn(),
  tabs: mockTabs(EDIT_PREVIEW_VIEWS),
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe(`<${ViewTabs.name}/>`, () => {
  let user: UserEvent;

  beforeEach(() => {
    user = userEvent.setup();
  });

  it('names the tablist "Edit or preview" by default', () => {
    setup();

    const tabList = screen.queryByRole('tablist', { name: COPY.ariaLabel });

    expect(tabList).toBeInTheDocument();
  });

  it('names the tablist with the name the caller gives', () => {
    setup({ ariaLabel: MOCK_NAME });

    const tabList = screen.queryByRole('tablist', { name: MOCK_NAME });

    expect(tabList).toBeInTheDocument();
  });

  it.each(Object.values(VIEW_TABS_VARIANT))(
    'marks the selected tab in the %s variant',
    (variant) => {
      setup({ variant, value: PREVIEW_VIEW });

      const tabList = screen.getByRole('tablist');
      const previewTab = within(tabList).getByRole('tab', {
        name: COPY.previewTab,
      });
      const editTab = within(tabList).getByRole('tab', { name: COPY.editTab });

      expect(previewTab).toHaveAttribute(ARIA_ATTRIBUTE.SELECTED, String(true));
      expect(editTab).toHaveAttribute(ARIA_ATTRIBUTE.SELECTED, String(false));
    },
  );

  it('reports the tab the user picks', async () => {
    const onChange = vi.fn();
    setup({ variant: VIEW_TABS_VARIANT.UNDERLINE, isSticky: true, onChange });

    const previewTab = screen.getByRole('tab', { name: COPY.previewTab });

    await user.click(previewTab);

    expect(onChange).toHaveBeenCalledWith(PREVIEW_VIEW);
  });

  it('shows the views the caller names', () => {
    setup({ tabs: mockTabs(POST_DETAILS_VIEWS), value: DETAILS_VIEW });

    const [firstTab, secondTab] = screen.getAllByRole('tab');

    expect(firstTab).toHaveAccessibleName(COPY.postTab);
    expect(secondTab).toHaveAccessibleName(COPY.detailsTab);
    expect(secondTab).toHaveAttribute(ARIA_ATTRIBUTE.SELECTED, String(true));
  });

  it('shows no tabs when the caller says the layout is not tabbed', () => {
    setup({ isTabbed: false });

    const tabList = screen.queryByRole('tablist');

    expect(tabList).not.toBeInTheDocument();
  });
});

describe(useViewTabs.name, () => {
  it('opens on the first of the views the caller names', () => {
    const { result } = renderHookWithIntl(() =>
      useViewTabs({ views: POST_DETAILS_VIEWS }),
    );

    expect(result.current.view).toBe(POST_VIEW);
  });

  it('gives the panels tabpanel roles below lg when the caller does not decide', () => {
    const { result } = renderHookWithIntl(() => useViewTabs());

    expect(result.current.panelProps(EDIT_VIEW).role).toBe('tabpanel');
  });

  describe('from lg', () => {
    beforeEach(() => {
      stubLgUpWindow();
    });

    it('drops the tabpanel roles when the caller does not decide', () => {
      const { result } = renderHookWithIntl(() => useViewTabs());

      expect(result.current.panelProps(EDIT_VIEW).role).toBeUndefined();
    });

    it('keeps the tabpanel roles while the caller says the layout is tabbed', () => {
      const { result } = renderHookWithIntl(() =>
        useViewTabs({ isTabbed: true }),
      );
      const { panelProps, tabsProps } = result.current;

      expect(panelProps(PREVIEW_VIEW).role).toBe('tabpanel');
      expect(panelProps(PREVIEW_VIEW)[ARIA_ATTRIBUTE.LABELLEDBY]).toBe(
        tabsProps.tabs.find(({ view }) => view === PREVIEW_VIEW)?.tab,
      );
    });
  });

  it('drops the tabpanel roles below lg while the caller says the layout is not tabbed', () => {
    const { result } = renderHookWithIntl(() =>
      useViewTabs({ isTabbed: false }),
    );

    expect(result.current.panelProps(EDIT_VIEW).role).toBeUndefined();
    expect(result.current.tabsProps.isTabbed).toBe(false);
  });
});

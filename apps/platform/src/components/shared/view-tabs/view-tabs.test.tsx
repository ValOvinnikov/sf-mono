import { faker } from '@faker-js/faker';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import {
  EDIT_PREVIEW_VIEWS,
  POST_DETAILS_VIEWS,
  VIEW_TABS_VARIANT,
  VIEWS,
} from '@platform/constants/view-tabs';
import {
  customRender,
  renderHookWithIntl,
  screen,
  within,
} from '@platform/testing/custom-render';
import { stubLgUpWindow } from '@platform/testing/match-media';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { fromKeys } from 'remeda';

import { useViewTabs } from './use-view-tabs';
import { ViewTabs } from './view-tabs';

faker.seed(6389);

const DEFAULT_NAME = 'Edit or preview';
const EDIT_TAB = 'Edit';
const PREVIEW_TAB = 'Preview';
const MOCK_NAME = faker.lorem.words(2);
const POST_TAB = 'Post';
const DETAILS_TAB = 'Details';
const MOCK_IDS = fromKeys(VIEWS, () => ({
  tab: faker.string.alpha(8),
  panel: faker.string.alpha(8),
}));

const setup = customRender(ViewTabs, {
  value: 'edit',
  onChange: vi.fn(),
  ids: MOCK_IDS,
  views: EDIT_PREVIEW_VIEWS,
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

    const tabList = screen.queryByRole('tablist', { name: DEFAULT_NAME });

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
      setup({ variant, value: 'preview' });

      const tabList = screen.getByRole('tablist');
      const previewTab = within(tabList).getByRole('tab', {
        name: PREVIEW_TAB,
      });
      const editTab = within(tabList).getByRole('tab', { name: EDIT_TAB });

      expect(previewTab).toHaveAttribute(ARIA_ATTRIBUTE.SELECTED, String(true));
      expect(editTab).toHaveAttribute(ARIA_ATTRIBUTE.SELECTED, String(false));
    },
  );

  it('reports the tab the user picks', async () => {
    const onChange = vi.fn();
    setup({ variant: VIEW_TABS_VARIANT.UNDERLINE, isSticky: true, onChange });

    const previewTab = screen.getByRole('tab', { name: PREVIEW_TAB });

    await user.click(previewTab);

    expect(onChange).toHaveBeenCalledWith('preview');
  });

  it('shows the views the caller names', () => {
    setup({ views: POST_DETAILS_VIEWS, value: 'details' });

    const [firstTab, secondTab] = screen.getAllByRole('tab');

    expect(firstTab).toHaveAccessibleName(POST_TAB);
    expect(secondTab).toHaveAccessibleName(DETAILS_TAB);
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

    expect(result.current.view).toBe('post');
  });

  it('gives the panels tabpanel roles below lg when the caller does not decide', () => {
    const { result } = renderHookWithIntl(() => useViewTabs());

    expect(result.current.panelProps('edit').role).toBe('tabpanel');
  });

  describe('from lg', () => {
    beforeEach(() => {
      stubLgUpWindow();
    });

    it('drops the tabpanel roles when the caller does not decide', () => {
      const { result } = renderHookWithIntl(() => useViewTabs());

      expect(result.current.panelProps('edit').role).toBeUndefined();
    });

    it('keeps the tabpanel roles while the caller says the layout is tabbed', () => {
      const { result } = renderHookWithIntl(() =>
        useViewTabs({ isTabbed: true }),
      );
      const { panelProps, tabsProps } = result.current;

      expect(panelProps('preview').role).toBe('tabpanel');
      expect(panelProps('preview')[ARIA_ATTRIBUTE.LABELLEDBY]).toBe(
        tabsProps.ids.preview.tab,
      );
    });
  });

  it('drops the tabpanel roles below lg while the caller says the layout is not tabbed', () => {
    const { result } = renderHookWithIntl(() =>
      useViewTabs({ isTabbed: false }),
    );

    expect(result.current.panelProps('edit').role).toBeUndefined();
    expect(result.current.tabsProps.isTabbed).toBe(false);
  });
});

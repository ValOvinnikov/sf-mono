import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_LANGUAGE_SEARCH_PARAM } from '@platform/constants/content-language';
import {
  CONTENT_LIST_SEARCH_PARAM,
  CONTENT_LIST_STATUS,
} from '@platform/constants/content-list';
import messages from '@platform/i18n/messages/en.json';
import { usePathname } from '@platform/i18n/navigation';
import { mockContentLanguageState } from '@platform/testing/content-editor/content-language-fixtures';
import { renderInContentLanguage } from '@platform/testing/content-editor/render-in-content-language';
import {
  renderWithIntl,
  screen,
  waitFor,
} from '@platform/testing/custom-render';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import { mockLocaleRouter } from '@platform/testing/mock-locale-router';
import { mockSearchParams } from '@platform/testing/search-params';
import { adminRoutes } from '@platform/utils/routes/routes';
import {
  LOCALE_BCP47_TAGS,
  LOCALE_ISO_CODES,
} from '@shinefold/config/constants';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { LanguageSwitcher } from './language-switcher';

vi.mock('@platform/i18n/navigation');

const { EN, NL, FR } = LOCALE_ISO_CODES;
const { languageNames, languagesSettings, contentLanguage } = messages;
const MENU_ITEM_RADIO = 'menuitemradio';
const LIST_PATH = adminRoutes.dashboardContent(CONTENT_SECTION.POSTS);
const STATUS_QUERY = `${CONTENT_LIST_SEARCH_PARAM.STATUS}=${CONTENT_LIST_STATUS.DRAFT}`;
const DUTCH_QUERY = `${CONTENT_LANGUAGE_SEARCH_PARAM.LANGUAGE}=${LOCALE_BCP47_TAGS.NL}`;
const MOCK_EXTRA_DESCRIPTION = 'Not translated yet';

const triggerName = (language: string) =>
  contentLanguage.switcherLabel.replace('{language}', language);
const ENGLISH_TRIGGER = triggerName(languageNames.EN);
const DUTCH_TRIGGER = triggerName(languageNames.NL);

const getItem = (name: string) => screen.getByRole(MENU_ITEM_RADIO, { name });

describe(`<${LanguageSwitcher.name}/>`, () => {
  let user: UserEvent;
  let router: ReturnType<typeof mockLocaleRouter>;

  beforeEach(() => {
    user = userEvent.setup();
    router = mockLocaleRouter();
    vi.mocked(usePathname).mockReturnValue(LIST_PATH);
  });

  const openMenu = async (name: string) => {
    const trigger = screen.getByRole('button', { name });
    await user.click(trigger);
    return screen.findByRole('menu');
  };

  it('names the current language on its trigger', () => {
    renderInContentLanguage(
      <LanguageSwitcher />,
      mockContentLanguageState({ current: NL }),
    );

    const trigger = screen.getByRole('button', { name: DUTCH_TRIGGER });

    expect(trigger).toHaveTextContent(languageNames.NL);
  });

  it('shows nothing on a site with one language', () => {
    renderInContentLanguage(
      <LanguageSwitcher />,
      mockContentLanguageState({ offered: [EN], live: [EN] }),
    );

    const trigger = screen.queryByRole('button');

    expect(trigger).not.toBeInTheDocument();
  });

  it('shows nothing outside a content screen', () => {
    renderWithIntl(<LanguageSwitcher />);

    const trigger = screen.queryByRole('button');

    expect(trigger).not.toBeInTheDocument();
  });

  it('names each item by its language and describes it by its notes', async () => {
    renderInContentLanguage(
      <LanguageSwitcher descriptions={{ NL: MOCK_EXTRA_DESCRIPTION }} />,
      mockContentLanguageState({ offered: [EN, NL, FR], live: [EN, NL] }),
    );
    await openMenu(ENGLISH_TRIGGER);

    const english = getItem(languageNames.EN);
    const dutch = getItem(languageNames.NL);
    const french = getItem(languageNames.FR);

    expect(english).toHaveAccessibleDescription(
      contentLanguage.defaultLanguage,
    );
    expect(dutch).toHaveAccessibleDescription(MOCK_EXTRA_DESCRIPTION);
    expect(french).toHaveAccessibleDescription(languagesSettings.keptBadge);
  });

  it('removes the parameter when the default language is chosen', async () => {
    mockSearchParams(DUTCH_QUERY);
    renderInContentLanguage(
      <LanguageSwitcher />,
      mockContentLanguageState({ current: NL }),
    );
    await openMenu(DUTCH_TRIGGER);

    const english = getItem(languageNames.EN);
    await user.click(english);

    expect(router.replace).toHaveBeenCalledExactlyOnceWith(LIST_PATH);
  });

  describe('in the default language', () => {
    beforeEach(() => {
      renderInContentLanguage(<LanguageSwitcher />);
    });

    it('lists the offered languages in order and checks the current one', async () => {
      await openMenu(ENGLISH_TRIGGER);

      const items = screen.getAllByRole(MENU_ITEM_RADIO);
      const [english, dutch] = items;

      expect(items.map((item) => item.textContent)).toEqual([
        `${languageNames.EN}${contentLanguage.defaultLanguage}`,
        languageNames.NL,
      ]);
      expect(english).toBeChecked();
      expect(dutch).not.toBeChecked();
    });

    it('chooses with the keyboard alone', async () => {
      const trigger = screen.getByRole('button', { name: ENGLISH_TRIGGER });
      trigger.focus();

      await user.keyboard(USER_EVENT_KEY.ENTER);
      const dutch = await screen.findByRole(MENU_ITEM_RADIO, {
        name: languageNames.NL,
      });
      await user.keyboard(USER_EVENT_KEY.ARROW_DOWN);
      await waitFor(() => expect(dutch).toHaveFocus());
      await user.keyboard(USER_EVENT_KEY.ENTER);

      expect(router.replace).toHaveBeenCalledExactlyOnceWith(
        `${LIST_PATH}?${DUTCH_QUERY}`,
      );
    });

    it('returns focus to the trigger on Escape', async () => {
      const menu = await openMenu(ENGLISH_TRIGGER);
      const trigger = screen.getByRole('button', { name: ENGLISH_TRIGGER });

      await user.keyboard(USER_EVENT_KEY.ESCAPE);

      await waitFor(() => expect(menu).not.toBeInTheDocument());
      expect(trigger).toHaveFocus();
    });
  });

  describe('on a filtered list', () => {
    beforeEach(() => {
      mockSearchParams(STATUS_QUERY);
      renderInContentLanguage(<LanguageSwitcher />);
    });

    it('replaces the address with the chosen language, keeping the filters', async () => {
      await openMenu(ENGLISH_TRIGGER);

      const dutch = getItem(languageNames.NL);
      await user.click(dutch);

      expect(router.replace).toHaveBeenCalledExactlyOnceWith(
        `${LIST_PATH}?${STATUS_QUERY}&${DUTCH_QUERY}`,
      );
      expect(router.push).not.toHaveBeenCalled();
    });
  });
});

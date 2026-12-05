import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_EDITOR_SEARCH_PARAM } from '@platform/constants/content-editor-search-param';
import {
  CONTENT_LANGUAGE_SEARCH_PARAM,
  TRANSLATION_STATE,
} from '@platform/constants/content-language';
import messages from '@platform/i18n/messages/en.json';
import { usePathname } from '@platform/i18n/navigation';
import {
  DUTCH_QUERY,
  ENGLISH_SWITCHER,
  languageSwitcherName,
  mockContentLanguageState,
  STATUS_QUERY,
} from '@platform/testing/content-editor/content-language-fixtures';
import { MOCK_LINK_LABEL_FIELD } from '@platform/testing/content-editor/fixtures';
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
const MOCK_EXTRA_DESCRIPTION = 'Not translated yet';

const DUTCH_SWITCHER = languageSwitcherName(NL);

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

    const trigger = screen.getByRole('button', { name: DUTCH_SWITCHER });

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
    await openMenu(ENGLISH_SWITCHER);

    const english = getItem(languageNames.EN);
    const dutch = getItem(languageNames.NL);
    const french = getItem(languageNames.FR);

    expect(english).toHaveAccessibleDescription(
      contentLanguage.defaultLanguage,
    );
    expect(dutch).toHaveAccessibleDescription(MOCK_EXTRA_DESCRIPTION);
    expect(french).toHaveAccessibleDescription(languagesSettings.keptBadge);
  });

  it('describes a language with no version, or one in the trash', async () => {
    renderInContentLanguage(
      <LanguageSwitcher />,
      mockContentLanguageState({
        offered: [EN, NL, FR],
        live: [EN, NL, FR],
        versionStates: {
          [NL]: TRANSLATION_STATE.MISSING,
          [FR]: TRANSLATION_STATE.IN_TRASH,
        },
      }),
    );
    await openMenu(ENGLISH_SWITCHER);

    const dutch = getItem(languageNames.NL);
    const french = getItem(languageNames.FR);

    expect(dutch).toHaveAccessibleDescription(contentLanguage.notTranslated);
    expect(french).toHaveAccessibleDescription(contentLanguage.inTrash);
  });

  describe('on a Dutch address', () => {
    beforeEach(() => {
      mockSearchParams(DUTCH_QUERY);
    });

    it('removes the parameter when the default language is chosen', async () => {
      renderInContentLanguage(
        <LanguageSwitcher />,
        mockContentLanguageState({ current: NL }),
      );
      await openMenu(DUTCH_SWITCHER);

      const english = getItem(languageNames.EN);
      await user.click(english);

      expect(router.replace).toHaveBeenCalledExactlyOnceWith(LIST_PATH);
    });

    it('names the default language when chosen on a page in another language', async () => {
      renderInContentLanguage(
        <LanguageSwitcher />,
        mockContentLanguageState({ current: NL, pageLanguage: NL }),
      );
      await openMenu(DUTCH_SWITCHER);

      const english = getItem(languageNames.EN);
      await user.click(english);

      expect(router.replace).toHaveBeenCalledExactlyOnceWith(
        `${LIST_PATH}?${CONTENT_LANGUAGE_SEARCH_PARAM.LANGUAGE}=${LOCALE_BCP47_TAGS.EN}`,
      );
    });
  });

  it('drops a field revealed earlier when switching language', async () => {
    mockSearchParams(
      new URLSearchParams({
        [CONTENT_EDITOR_SEARCH_PARAM.FIELD]: MOCK_LINK_LABEL_FIELD,
      }).toString(),
    );
    renderInContentLanguage(<LanguageSwitcher />);
    await openMenu(ENGLISH_SWITCHER);

    const dutch = getItem(languageNames.NL);
    await user.click(dutch);

    expect(router.replace).toHaveBeenCalledExactlyOnceWith(
      `${LIST_PATH}?${DUTCH_QUERY}`,
    );
  });

  describe('in the default language', () => {
    beforeEach(() => {
      renderInContentLanguage(<LanguageSwitcher />);
    });

    it('lists the offered languages in order and checks the current one', async () => {
      await openMenu(ENGLISH_SWITCHER);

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
      const trigger = screen.getByRole('button', { name: ENGLISH_SWITCHER });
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
      const menu = await openMenu(ENGLISH_SWITCHER);
      const trigger = screen.getByRole('button', { name: ENGLISH_SWITCHER });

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
      await openMenu(ENGLISH_SWITCHER);

      const dutch = getItem(languageNames.NL);
      await user.click(dutch);

      expect(router.replace).toHaveBeenCalledExactlyOnceWith(
        `${LIST_PATH}?${STATUS_QUERY}&${DUTCH_QUERY}`,
      );
      expect(router.push).not.toHaveBeenCalled();
    });
  });
});

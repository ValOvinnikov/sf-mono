import type { TContentLanguageState } from '@platform/context/content-language-provider';
import messages from '@platform/i18n/messages/en.json';
import { mockContentLanguageState } from '@platform/testing/content-editor/content-language-fixtures';
import { renderInContentLanguage } from '@platform/testing/content-editor/render-in-content-language';
import { screen } from '@platform/testing/custom-render';
import { adminRoutes } from '@platform/utils/routes/routes';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { KeptLanguageNotice } from './kept-language-notice';

vi.mock('@platform/i18n/navigation');

const { EN, NL, FR } = LOCALE_ISO_CODES;
const { contentLanguage, languageNames } = messages;
const SEE_PLANS = messages.contentEditor.media.storage.seePlans;
const KEPT_FRENCH: Partial<TContentLanguageState> = {
  offered: [EN, NL, FR],
  live: [EN, NL],
  current: FR,
};

const setup = (canUpgrade = true, overrides = KEPT_FRENCH) =>
  renderInContentLanguage(
    <KeptLanguageNotice />,
    mockContentLanguageState({ ...overrides, canUpgrade }),
  );

describe(`<${KeptLanguageNotice.name}/>`, () => {
  it('warns that a kept language is not live, with the upgrade link for the Owner', () => {
    setup();

    const title = screen.getByText(
      contentLanguage.keptTitle.replace('{language}', languageNames.FR),
    );
    const upgrade = screen.getByRole('link', { name: SEE_PLANS });

    expect(title).toBeVisible();
    expect(upgrade).toHaveAttribute('href', adminRoutes.dashboardUpgrade());
  });

  it('offers an Editor no upgrade link', () => {
    setup(false);

    const upgrade = screen.queryByRole('link', { name: SEE_PLANS });

    expect(upgrade).not.toBeInTheDocument();
  });

  it('says nothing while a live language is chosen', () => {
    setup(true, { ...KEPT_FRENCH, current: NL });

    const notice = screen.queryByRole('note');

    expect(notice).not.toBeInTheDocument();
  });
});

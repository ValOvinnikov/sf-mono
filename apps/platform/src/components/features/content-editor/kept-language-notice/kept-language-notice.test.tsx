import messages from '@platform/i18n/messages/en.json';
import {
  keptLanguageTitle,
  MOCK_KEPT_FRENCH,
  mockContentLanguageState,
} from '@platform/testing/content-editor/content-language-fixtures';
import { renderInContentLanguage } from '@platform/testing/content-editor/render-in-content-language';
import { screen } from '@platform/testing/custom-render';
import { adminRoutes } from '@platform/utils/routes/routes';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { KeptLanguageNotice } from './kept-language-notice';

vi.mock('@platform/i18n/navigation');

const SEE_PLANS = messages.contentEditor.media.storage.seePlans;

const setup = (canUpgrade = true, overrides = MOCK_KEPT_FRENCH) =>
  renderInContentLanguage(
    <KeptLanguageNotice />,
    mockContentLanguageState({ ...overrides, canUpgrade }),
  );

describe(`<${KeptLanguageNotice.name}/>`, () => {
  it('announces that a kept language is not live, linking the Owner to plans', () => {
    setup();

    const notice = screen.getByRole('status');
    const upgrade = screen.getByRole('link', { name: SEE_PLANS });

    expect(notice).toHaveTextContent(keptLanguageTitle(LOCALE_ISO_CODES.FR));
    expect(upgrade).toHaveAttribute('href', adminRoutes.dashboardUpgrade());
  });

  it('offers an Editor no upgrade link', () => {
    setup(false);

    const upgrade = screen.queryByRole('link', { name: SEE_PLANS });

    expect(upgrade).not.toBeInTheDocument();
  });

  it('says nothing while a live language is chosen', () => {
    setup(true, { ...MOCK_KEPT_FRENCH, current: LOCALE_ISO_CODES.NL });

    const notice = screen.queryByRole('status');

    expect(notice).not.toBeInTheDocument();
  });
});

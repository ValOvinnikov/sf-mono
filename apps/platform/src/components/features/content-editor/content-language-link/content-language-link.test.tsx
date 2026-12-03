import { faker } from '@faker-js/faker';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_LANGUAGE_SEARCH_PARAM } from '@platform/constants/content-language';
import { mockContentLanguageState } from '@platform/testing/content-editor/content-language-fixtures';
import { renderInContentLanguage } from '@platform/testing/content-editor/render-in-content-language';
import { screen } from '@platform/testing/custom-render';
import { adminRoutes } from '@platform/utils/routes/routes';
import {
  LOCALE_BCP47_TAGS,
  LOCALE_ISO_CODES,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';

import { ContentLanguageLink } from './content-language-link';

vi.mock('@platform/i18n/navigation');

faker.seed(8511);

const EDITOR_HREF = adminRoutes.dashboardContentDocument(
  CONTENT_SECTION.POSTS,
  faker.string.uuid(),
);
const LINK_TEXT = faker.lorem.words(3);

const setup = (current: TLocaleIsoCode) =>
  renderInContentLanguage(
    <ContentLanguageLink href={EDITOR_HREF}>{LINK_TEXT}</ContentLanguageLink>,
    mockContentLanguageState({ current }),
  );

describe(`<${ContentLanguageLink.name}/>`, () => {
  it('opens its target in the chosen language', () => {
    setup(LOCALE_ISO_CODES.NL);

    const link = screen.getByRole('link', { name: LINK_TEXT });

    expect(link).toHaveAttribute(
      'href',
      `${EDITOR_HREF}?${CONTENT_LANGUAGE_SEARCH_PARAM.LANGUAGE}=${LOCALE_BCP47_TAGS.NL}`,
    );
  });

  it('opens its target plainly in the default language', () => {
    setup(LOCALE_ISO_CODES.EN);

    const link = screen.getByRole('link', { name: LINK_TEXT });

    expect(link).toHaveAttribute('href', EDITOR_HREF);
  });
});

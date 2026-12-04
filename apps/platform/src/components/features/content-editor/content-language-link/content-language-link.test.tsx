import { faker } from '@faker-js/faker';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  DUTCH_QUERY,
  mockContentLanguageState,
} from '@platform/testing/content-editor/content-language-fixtures';
import { renderInContentLanguage } from '@platform/testing/content-editor/render-in-content-language';
import { screen } from '@platform/testing/custom-render';
import { adminRoutes } from '@platform/utils/routes/routes';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { ContentLanguageLink } from './content-language-link';

vi.mock('@platform/i18n/navigation');

faker.seed(8511);

const MOCK_EDITOR_HREF = adminRoutes.dashboardContentDocument(
  CONTENT_SECTION.POSTS,
  faker.string.uuid(),
);
const MOCK_LINK_TEXT = faker.lorem.words(3);

describe(`<${ContentLanguageLink.name}/>`, () => {
  it.each([
    [
      'in the chosen language',
      LOCALE_ISO_CODES.NL,
      `${MOCK_EDITOR_HREF}?${DUTCH_QUERY}`,
    ],
    ['plainly in the default language', LOCALE_ISO_CODES.EN, MOCK_EDITOR_HREF],
  ])('opens its target %s', (_case, current, expected) => {
    renderInContentLanguage(
      <ContentLanguageLink href={MOCK_EDITOR_HREF}>
        {MOCK_LINK_TEXT}
      </ContentLanguageLink>,
      mockContentLanguageState({ current }),
    );

    const link = screen.getByRole('link', { name: MOCK_LINK_TEXT });

    expect(link).toHaveAttribute('href', expected);
  });
});

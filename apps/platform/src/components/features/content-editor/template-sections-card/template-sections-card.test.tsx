import messages from '@platform/i18n/messages/en.json';
import { loadTemplateSections } from '@platform/server/content-editor/load-template-sections';
import {
  MOCK_FAQ_MODULE_TYPE,
  MOCK_HERO_MODULE_TYPE,
  mockDocumentId,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { customRenderAsync, screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { createMockFaker } from '@platform/testing/mock-faker';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { TemplateSectionsCard } from './template-sections-card';

vi.mock('@platform/server/content-editor/load-template-sections');

const cardFaker = createMockFaker(8483);

const MOCK_TEMPLATE_TITLE = cardFaker.lorem.words(2);
const MOCK_FAQ_TITLE = cardFaker.lorem.words(2);
const MOCK_PLACEMENT = cardFaker.lorem.sentence();
const MOCK_TEMPLATE_HREF = `/${cardFaker.lorem.slug()}`;
const t = makeEnTranslator('templateSectionsCard');
const HERO_NAME = messages.contentModel.module_heroStatement.title;

const setup = customRenderAsync(TemplateSectionsCard, {
  tenant: { id: MOCK_TENANT_ID, locale: LOCALE_ISO_CODES.EN },
  templateId: mockDocumentId(),
  templateHref: MOCK_TEMPLATE_HREF,
  placement: MOCK_PLACEMENT,
});

describe(`<${TemplateSectionsCard.name}/>`, () => {
  it('shows the hero and sections as fixed rows linking to the template', async () => {
    vi.mocked(loadTemplateSections).mockResolvedValueOnce({
      title: MOCK_TEMPLATE_TITLE,
      hero: {
        id: mockDocumentId(),
        type: MOCK_HERO_MODULE_TYPE,
        title: undefined,
        isChanged: false,
      },
      modules: [
        {
          id: mockDocumentId(),
          type: MOCK_FAQ_MODULE_TYPE,
          title: MOCK_FAQ_TITLE,
          isChanged: true,
        },
      ],
    });
    await setup();
    const editLink = screen.getByRole('link', {
      name: t('editTemplate', { title: MOCK_TEMPLATE_TITLE }),
    });
    const fixedBadges = screen.getAllByText(t('fixed'));
    const heroRows = screen.getAllByText(t('hero', { type: HERO_NAME }));
    const faqRow = screen.getByText(MOCK_FAQ_TITLE);
    const changedBadge = screen.getByText(t('changed'));
    const placement = screen.getByText(MOCK_PLACEMENT);

    expect(editLink).toHaveAttribute('href', MOCK_TEMPLATE_HREF);
    expect(fixedBadges).toHaveLength(2);
    expect(heroRows).not.toHaveLength(0);
    expect(faqRow).toBeInTheDocument();
    expect(changedBadge).toBeInTheDocument();
    expect(placement).toBeInTheDocument();
  });

  it('says the template adds nothing when it has no hero or sections', async () => {
    vi.mocked(loadTemplateSections).mockResolvedValueOnce({
      title: MOCK_TEMPLATE_TITLE,
      hero: undefined,
      modules: [],
    });
    await setup();
    const empty = screen.getByText(t('empty'));
    const placement = screen.queryByText(MOCK_PLACEMENT);

    expect(empty).toBeInTheDocument();
    expect(placement).not.toBeInTheDocument();
  });
});

import messages from '@platform/i18n/messages/en.json';
import {
  MOCK_FAQ_MODULE_TYPE,
  MOCK_HERO_MODULE_TYPE,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { customRenderAsync, screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { TemplateSectionsCard } from './template-sections-card';

const cardFaker = createMockFaker(8483);

const MOCK_FAQ_TITLE = cardFaker.lorem.words(2);
const MOCK_PLACEMENT = cardFaker.lorem.sentence();
const MOCK_EDIT_HREF = `/${mockPageId()}`;
const MOCK_EMPTY_NOTE = cardFaker.lorem.sentence();
const t = makeEnTranslator('templateSectionsCard');
const HERO_NAME = messages.contentModel.module_heroStatement.title;

const setup = customRenderAsync(TemplateSectionsCard, {
  sections: undefined,
  placement: MOCK_PLACEMENT,
});

describe(`<${TemplateSectionsCard.name}/>`, () => {
  it('shows the hero and sections as fixed rows, marking changed ones', async () => {
    await setup({
      sections: {
        hero: {
          id: mockPageId(),
          type: MOCK_HERO_MODULE_TYPE,
          title: undefined,
          isChanged: false,
        },
        modules: [
          {
            id: mockPageId(),
            type: MOCK_FAQ_MODULE_TYPE,
            title: MOCK_FAQ_TITLE,
            isChanged: true,
          },
        ],
      },
    });
    const fixedBadges = screen.getAllByText(t('fixed'));
    const heroRow = screen.getByText(t('hero', { type: HERO_NAME }));
    const faqRow = screen.getByText(MOCK_FAQ_TITLE);
    const changedBadge = screen.getByText(t('changed'));
    const placement = screen.getByText(MOCK_PLACEMENT);

    expect(fixedBadges).toHaveLength(2);
    expect(heroRow).toBeInTheDocument();
    expect(faqRow).toBeInTheDocument();
    expect(changedBadge).toBeInTheDocument();
    expect(placement).toBeInTheDocument();
  });

  it('says the template adds nothing when it has no hero or sections', async () => {
    await setup({ sections: { hero: undefined, modules: [] } });
    const empty = screen.getByText(t('empty'));
    const placement = screen.queryByText(MOCK_PLACEMENT);

    expect(empty).toBeInTheDocument();
    expect(placement).not.toBeInTheDocument();
  });

  it('links to the template’s editor', async () => {
    await setup({
      sections: { hero: undefined, modules: [] },
      editHref: MOCK_EDIT_HREF,
    });
    const edit = screen.getByRole('link', { name: t('editTemplate') });

    expect(edit).toHaveAttribute('href', MOCK_EDIT_HREF);
  });

  it('shows the note it is given when there is no template', async () => {
    await setup({ emptyNote: MOCK_EMPTY_NOTE });
    const note = screen.getByText(MOCK_EMPTY_NOTE);

    expect(note).toBeInTheDocument();
  });
});

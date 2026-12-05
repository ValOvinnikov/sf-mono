import { DraftSaveStatus } from '@platform/components/features/content-editor/editor-header-actions/components/draft-save-status/draft-save-status';
import { InPlaceDocumentsContext } from '@platform/components/features/content-editor/fields/in-place-document';
import {
  ModuleSectionFocusContext,
  ModuleSectionUsesContext,
} from '@platform/components/features/content-editor/fields/module-sections-field';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_SAVE_STATUS_TEST_ID,
} from '@platform/constants/content-editor';
import messages from '@platform/i18n/messages/en.json';
import type { TSaveContentDraftResult } from '@platform/server/content/save-content-draft-result';
import {
  MOCK_DRAFT_SAVED,
  mockSaveContentDraft,
} from '@platform/testing/content-editor/action-fixtures';
import { mockChangedElsewhere } from '@platform/testing/content-editor/editor-view-fixtures';
import {
  MOCK_CONTENT_MODEL_CONTEXT,
  MOCK_CONTENT_REVISION,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_FAQ_MODULE_TYPE,
  MOCK_PRICING_MODULE_TYPE,
  mockCtaModuleDocument,
  mockInPlaceActions,
  mockLandingPageDocument,
  mockModuleMember,
  mockReference,
} from '@platform/testing/content-editor/page-editor-fixtures';
import {
  mockPageTemplateOption,
  mockPageTemplates,
} from '@platform/testing/content-editor/page-template-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import {
  mockContentReferences,
  mockReferenceCandidate,
} from '@platform/testing/content-editor/reference-fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { act, screen, waitFor, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import {
  CONTENT_RULE,
  MODULE_PACK,
  RULE_LEVEL,
} from '@shinefold/config/constants';
import { TEMPLATE_FIELD } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { PageEditorCards } from './page-editor-cards';

vi.mock('@platform/i18n/base-navigation');

const cardsFaker = createMockFaker(8481);

const MOCK_TEMPLATE_CARD = cardsFaker.lorem.words(3);
const MOCK_HERO_TEMPLATE_CARD = cardsFaker.lorem.words(3);
const MOCK_TEMPLATE = mockPageTemplateOption({
  sectionsCard: <p>{MOCK_TEMPLATE_CARD}</p>,
});
const MOCK_HERO_TEMPLATE = mockPageTemplateOption({
  hasHero: true,
  sectionsCard: <p>{MOCK_HERO_TEMPLATE_CARD}</p>,
});
const MOCK_USE_COUNT = 3;
const MOCK_CTA_TITLE = cardsFaker.lorem.words(2);
const MOCK_CTA = mockReferenceCandidate({
  type: MOCK_CTA_MODULE_TYPE,
  title: MOCK_CTA_TITLE,
});
const MOCK_FAQ = mockReferenceCandidate({
  type: MOCK_FAQ_MODULE_TYPE,
  status: CONTENT_DOCUMENT_STATUS.DRAFT,
});
const MOCK_PRICING_ID = mockPageId();
const pageEditorCopy = makeEnTranslator('pageEditor');
const templateEditorCopy = makeEnTranslator('templateEditor');
const sectionCountCopy = makeEnTranslator('moduleSectionsCard');
const sectionsCopy = makeEnTranslator('moduleSectionsField');
const listCopy = makeEnTranslator('sortableListField');
const rulesCopy = makeEnTranslator('contentModel.rules');
const landingFields = messages.contentModel.page_landing.fields;
const headingCopy = messages.contentModel.pageHeadingBlock.fields;
const MODULE_TITLE_NAME = {
  name: messages.contentModel.module_cta.fields.title.label,
};
const MOCK_SECTION_EDIT = cardsFaker.string.alpha(1);
const MOCK_SAVED_BY = cardsFaker.person.fullName();
const {
  saveStatus: SAVE_STATUS,
  status: STATUS,
  changedElsewhere: ELSEWHERE,
} = messages.contentEditor;
const [DRAFT_SAVED_PREFIX = ''] = SAVE_STATUS.SAVED.split('{time}');

const MOCK_CTA_MODULE = mockCtaModuleDocument({
  _id: MOCK_CTA.id,
  title: MOCK_CTA_TITLE,
});

const MOCK_MODULES = [
  mockModuleMember(MOCK_CTA_MODULE_TYPE, MOCK_CTA.id),
  mockModuleMember(MOCK_FAQ_MODULE_TYPE, MOCK_FAQ.id),
  mockModuleMember(MOCK_PRICING_MODULE_TYPE, MOCK_PRICING_ID),
];

let user: UserEvent;
let inPlace: ReturnType<typeof mockInPlaceActions>;
let savePage: ReturnType<typeof mockSaveContentDraft>;
let focusModule: (moduleId?: string) => void;

const renderCards = ({
  templateId = MOCK_TEMPLATE.id,
  modules = MOCK_MODULES,
} = {}) =>
  renderInContentDocumentForm(
    <InPlaceDocumentsContext value={inPlace}>
      <ModuleSectionFocusContext value={focusModule}>
        <ModuleSectionUsesContext value={{ [MOCK_CTA.id]: MOCK_USE_COUNT }}>
          <DraftSaveStatus />
          <PageEditorCards
            templates={mockPageTemplates([MOCK_TEMPLATE, MOCK_HERO_TEMPLATE])}
          />
        </ModuleSectionUsesContext>
      </ModuleSectionFocusContext>
    </InPlaceDocumentsContext>,
    {
      saveDraft: savePage,
      document: mockLandingPageDocument({
        modules,
        [TEMPLATE_FIELD]: mockReference(templateId),
      }),
      context: {
        ...MOCK_CONTENT_MODEL_CONTEXT,
        entitledModulePacks: [MODULE_PACK.CORE],
      },
      references: mockContentReferences({
        [MOCK_CTA.id]: MOCK_CTA,
        [MOCK_FAQ.id]: MOCK_FAQ,
      }),
    },
  );

beforeEach(() => {
  user = userEvent.setup();
  inPlace = mockInPlaceActions(MOCK_CTA_MODULE);
  savePage = mockSaveContentDraft();
  focusModule = vi.fn();
});

const sectionList = () =>
  within(screen.getByRole('list', { name: landingFields.modules.label }));

const sectionRows = () => sectionList().getAllByRole('listitem');

const openFirstSection = async () => {
  const firstEdit = screen.getByRole('button', {
    name: listCopy('editItem', { title: MOCK_CTA_TITLE }),
  });
  await user.click(firstEdit);
  return sectionList().findByRole('textbox', MODULE_TITLE_NAME);
};

const typeInFirstSection = async () => {
  const title = await openFirstSection();
  await user.type(title, MOCK_SECTION_EDIT);
};

const editFirstSection = async () => {
  await typeInFirstSection();
  await user.tab();
};

const closeFirstSection = async () => {
  const [closeButton] = screen.getAllByRole('button', {
    name: listCopy('closeItem', { title: MOCK_CTA_TITLE }),
  });
  await user.click(closeButton!);
};

const saveStatus = () => screen.getByTestId(CONTENT_SAVE_STATUS_TEST_ID);

const headingField = () =>
  screen.getByRole('textbox', { name: headingCopy.heading.label });

describe(`<${PageEditorCards.name}/>`, () => {
  describe('on a page with sections of its own', () => {
    beforeEach(() => {
      renderCards();
    });

    it('opens with the Page card first, then the template’s, the sections and search', () => {
      const cardTitles = screen
        .getAllByRole('heading', { level: 2 })
        .map(({ textContent }) => textContent);
      const templateCard = screen.getByText(MOCK_TEMPLATE_CARD);
      const sectionsHeading = screen.getByRole('heading', {
        name: pageEditorCopy('sections'),
      });

      expect(cardTitles).toEqual([
        pageEditorCopy('pageCard'),
        pageEditorCopy('sections'),
        pageEditorCopy('searchAndSharing'),
      ]);
      expect(templateCard.compareDocumentPosition(sectionsHeading)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });

    it('shows the Page card’s fields without a way to fold it', () => {
      const foldPage = screen.queryByRole('button', {
        name: pageEditorCopy('pageCard'),
      });
      const title = screen.getByRole('textbox', {
        name: landingFields.title.label,
      });
      const parentLabel = screen.getByText(landingFields.parent.label);
      const addressLabel = screen.getByText(landingFields.slug.label);

      expect(foldPage).not.toBeInTheDocument();
      expect(title).toBeVisible();
      expect(title).toHaveAccessibleDescription(pageEditorCopy('titleHint'));
      expect(parentLabel).toBeVisible();
      expect(addressLabel).toBeVisible();
      expect(headingField()).toBeVisible();
    });

    it('says nothing of a hero under Heading', () => {
      expect(headingField()).not.toHaveAccessibleDescription(
        expect.stringContaining(pageEditorCopy('headingCoveredByHero')),
      );
    });

    it('marks its own sections optional and counts them', () => {
      const optional = screen.getByText(pageEditorCopy('sectionsOptional'));
      const sectionCount = screen.getByText(
        sectionCountCopy('sectionCount', { count: MOCK_MODULES.length }),
      );
      const noSections = screen.queryByText(pageEditorCopy('noSections'));

      expect(optional).toBeInTheDocument();
      expect(sectionCount).toBeInTheDocument();
      expect(noSections).not.toBeInTheDocument();
    });

    it('lists the page’s sections in the order the site shows them', () => {
      const titles = sectionRows().map(
        (row) => within(row).getAllByText(/./)[0]?.textContent,
      );

      expect(titles).toEqual([
        MOCK_CTA_TITLE,
        MOCK_FAQ.title,
        messages.contentModel.module_pricing.title,
      ]);
    });

    it('marks a section used elsewhere and names the type of one used here', () => {
      const usedOn = screen.getByText(
        sectionsCopy('usedOn', { count: MOCK_USE_COUNT }),
      );
      const typeName = screen.getByText(messages.contentModel.module_faq.title);

      expect(usedOn).toBeInTheDocument();
      expect(typeName).toBeInTheDocument();
    });

    it('marks a section with a draft before it is opened', () => {
      const [, faqRow] = sectionRows();
      const draftBadge = within(faqRow!).getByText(STATUS.DRAFT);

      expect(draftBadge).toBeInTheDocument();
    });

    it('marks a section outside the plan with the plan’s reason', () => {
      const reason = screen.getByText(
        rulesCopy(CONTENT_RULE.MODULES_ENTITLED, { level: RULE_LEVEL.WARNING }),
      );

      expect(reason).toBeInTheDocument();
    });

    describe('a section opened in place', () => {
      it('loads the section, shows its form and outlines it in the preview', async () => {
        const title = await openFirstSection();

        expect(inPlace.loadDocument).toHaveBeenCalledExactlyOnceWith(
          MOCK_CTA.id,
        );
        expect(title).toBeVisible();
        expect(focusModule).toHaveBeenLastCalledWith(MOCK_CTA.id);
      });

      it.each([
        ['Close', 0],
        ['×', 1],
      ])('folds on %s and clears the outline', async (_label, index) => {
        await openFirstSection();
        const closeButton = screen.getAllByRole('button', {
          name: listCopy('closeItem', { title: MOCK_CTA_TITLE }),
        })[index];

        await user.click(closeButton!);
        const title = sectionList().queryByRole('textbox', MODULE_TITLE_NAME);

        expect(title).not.toBeInTheDocument();
        expect(focusModule).toHaveBeenLastCalledWith(undefined);
      });

      it('saves an edit to the section, not the page, and shows it changed', async () => {
        await editFirstSection();
        const changedBadge = screen.getByText(STATUS.CHANGED);
        const usedOn = screen.getByText(
          sectionsCopy('usedOn', { count: MOCK_USE_COUNT }),
        );

        expect(inPlace.saveDraft).toHaveBeenCalledExactlyOnceWith(MOCK_CTA.id, {
          document: {
            ...MOCK_CTA_MODULE,
            title: `${MOCK_CTA_TITLE}${MOCK_SECTION_EDIT}`,
          },
          revision: MOCK_CONTENT_REVISION,
        });
        expect(savePage).not.toHaveBeenCalled();
        expect(saveStatus()).toHaveTextContent(DRAFT_SAVED_PREFIX);
        expect(changedBadge).toBeInTheDocument();
        expect(usedOn).toBeInTheDocument();
      });

      describe('when a section’s save fails', () => {
        beforeEach(() => {
          inPlace.saveDraft.mockRejectedValueOnce(new Error());
        });

        it('says it couldn’t save and saves it on Retry', async () => {
          await editFirstSection();
          const failedStatus = saveStatus().textContent;
          const retryButton = screen.getByRole('button', {
            name: SAVE_STATUS.retry,
          });

          await user.click(retryButton);

          expect(failedStatus).toContain(SAVE_STATUS.FAILED);
          expect(inPlace.saveDraft).toHaveBeenCalledTimes(2);
          expect(saveStatus()).toHaveTextContent(DRAFT_SAVED_PREFIX);
        });

        it('keeps the failure after the section is closed', async () => {
          await typeInFirstSection();
          await closeFirstSection();
          const retryButton = await screen.findByRole('button', {
            name: SAVE_STATUS.retry,
          });

          expect(saveStatus()).toHaveTextContent(SAVE_STATUS.FAILED);
          expect(retryButton).toBeInTheDocument();
        });
      });

      it('names the section when someone else saved it first, offering only their version', async () => {
        inPlace.saveDraft.mockResolvedValueOnce(
          mockChangedElsewhere({ savedBy: MOCK_SAVED_BY }),
        );
        await editFirstSection();

        const dialog = await screen.findByRole('alertdialog');
        const loadTheirs = within(dialog).queryByRole('button', {
          name: ELSEWHERE.loadTheirs,
        });
        const keepMine = within(dialog).queryByRole('button', {
          name: ELSEWHERE.keepMine,
        });

        expect(dialog).toHaveTextContent(MOCK_SAVED_BY);
        expect(dialog).toHaveTextContent(ELSEWHERE.things.section);
        expect(loadTheirs).toBeInTheDocument();
        expect(keepMine).not.toBeInTheDocument();
      });

      it('keeps a section’s save in the header after it is closed', async () => {
        const { promise: moduleSave, resolve: finishModuleSave } =
          Promise.withResolvers<TSaveContentDraftResult>();
        inPlace.saveDraft.mockReturnValueOnce(moduleSave);
        await typeInFirstSection();
        await closeFirstSection();
        const statusWhileSaving = saveStatus().textContent;

        await act(async () => {
          finishModuleSave(MOCK_DRAFT_SAVED);
        });
        const changedBadge = await screen.findByText(STATUS.CHANGED);

        expect(statusWhileSaving).toContain(SAVE_STATUS.SAVING);
        expect(saveStatus()).toHaveTextContent(DRAFT_SAVED_PREFIX);
        expect(changedBadge).toBeInTheDocument();
      });

      it('saves a section’s pending edit before removing it', async () => {
        await typeInFirstSection();
        const removeButton = screen.getByRole('button', {
          name: sectionsCopy('remove'),
        });

        await user.click(removeButton);

        await waitFor(() => expect(sectionRows()).toHaveLength(2));
        expect(inPlace.saveDraft).toHaveBeenCalledWith(MOCK_CTA.id, {
          document: {
            ...MOCK_CTA_MODULE,
            title: `${MOCK_CTA_TITLE}${MOCK_SECTION_EDIT}`,
          },
          revision: MOCK_CONTENT_REVISION,
        });
      });

      it('removes the section from this page only', async () => {
        await openFirstSection();
        const removeButton = screen.getByRole('button', {
          name: sectionsCopy('remove'),
        });

        await user.click(removeButton);
        const removedTitle = screen.queryByText(MOCK_CTA_TITLE);

        expect(sectionRows()).toHaveLength(2);
        expect(removedTitle).not.toBeInTheDocument();
        expect(inPlace.saveDraft).not.toHaveBeenCalled();
      });
    });

    describe('with SEO and social sharing', () => {
      let header: HTMLElement;

      beforeEach(() => {
        header = screen.getByRole('button', {
          name: pageEditorCopy('searchAndSharing'),
        });
      });

      it('starts folded', () => {
        expect(header).toHaveAttribute(ARIA_ATTRIBUTE.EXPANDED, String(false));
      });

      it.each([USER_EVENT_KEY.ENTER, USER_EVENT_KEY.SPACE])(
        'opens and folds again from the keyboard on %s',
        async (key) => {
          header.focus();
          await user.keyboard(key);
          const openState = header.getAttribute(ARIA_ATTRIBUTE.EXPANDED);
          await user.keyboard(key);

          expect(openState).toBe(String(true));
          expect(header).toHaveAttribute(
            ARIA_ATTRIBUTE.EXPANDED,
            String(false),
          );
        },
      );

      describe('once opened', () => {
        beforeEach(async () => {
          await user.click(header);
        });

        it('titles the card once, with Meta title first under it', () => {
          const [card] = screen.getAllByRole('region', {
            name: pageEditorCopy('searchAndSharing'),
          });
          const titles = within(card!).getAllByText(
            pageEditorCopy('searchAndSharing'),
          );
          const [firstField] = within(card!).getAllByRole('textbox');

          expect(titles).toHaveLength(1);
          expect(firstField).toHaveAccessibleName(
            messages.contentModel.seo.fields.metaTitle.label,
          );
        });

        it('shows no section navigation setting', () => {
          const sectionNavigation = screen.queryByText(
            landingFields.sectionNavigation.label,
          );
          const showSectionNavigation = screen.queryByText(
            landingFields.showSectionNavigation.label,
          );

          expect(sectionNavigation).not.toBeInTheDocument();
          expect(showSectionNavigation).not.toBeInTheDocument();
        });
      });
    });
  });

  describe('on a page whose template has a hero', () => {
    beforeEach(() => {
      renderCards({ templateId: MOCK_HERO_TEMPLATE.id });
    });

    it('says under Heading that readers see the hero instead', () => {
      expect(headingField()).toHaveAccessibleDescription(
        expect.stringContaining(pageEditorCopy('headingCoveredByHero')),
      );
    });
  });

  it('follows another template chosen in the Page card', async () => {
    renderCards();
    const templateSelect = screen.getByRole('combobox', {
      name: templateEditorCopy('template'),
    });

    await user.click(templateSelect);
    const heroTemplate = await screen.findByRole('option', {
      name: new RegExp(MOCK_HERO_TEMPLATE.title!),
    });
    await user.click(heroTemplate);
    const heroCard = screen.getByText(MOCK_HERO_TEMPLATE_CARD);
    const previousCard = screen.queryByText(MOCK_TEMPLATE_CARD);

    expect(heroCard).toBeInTheDocument();
    expect(previousCard).not.toBeInTheDocument();
    expect(headingField()).toHaveAccessibleDescription(
      expect.stringContaining(pageEditorCopy('headingCoveredByHero')),
    );
  });

  describe('on a page with no sections of its own', () => {
    beforeEach(() => {
      renderCards({ modules: [] });
    });

    it('keeps the sections card and says the template’s show instead', () => {
      const sectionsHeading = screen.getByRole('heading', {
        name: pageEditorCopy('sections'),
      });
      const sectionCount = screen.getByText(
        sectionCountCopy('sectionCount', { count: 0 }),
      );
      const noSections = screen.getByText(pageEditorCopy('noSections'));

      expect(sectionsHeading).toBeInTheDocument();
      expect(sectionCount).toBeInTheDocument();
      expect(noSections).toBeInTheDocument();
    });
  });
});

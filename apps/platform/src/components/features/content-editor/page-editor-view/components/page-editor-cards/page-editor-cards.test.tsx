import {
  InPlaceDocumentsContext,
  type TInPlaceDocumentActions,
} from '@platform/components/features/content-editor/fields/in-place-document';
import {
  ModuleSectionFocusContext,
  ModuleSectionUsesContext,
} from '@platform/components/features/content-editor/fields/module-sections-field';
import type { TModulePages } from '@platform/components/features/content-editor/page-editor-view/page-editor-types';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { CONTENT_DRAFT_SAVE_DELAY_MS } from '@platform/constants/content-draft-save';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { CONTENT_EDITOR_SEARCH_PARAM } from '@platform/constants/content-editor-search-param';
import { ContentViewerProvider } from '@platform/context/content-viewer-provider';
import messages from '@platform/i18n/messages/en.json';
import { mockSaveContentDraft } from '@platform/testing/content-editor/action-fixtures';
import { EDITOR_CONTENT_VIEWER } from '@platform/testing/content-editor/content-viewers';
import { mockContentEditorDocument } from '@platform/testing/content-editor/editor-view-fixtures';
import { MOCK_CONTENT_REVISION } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_FAQ_MODULE_TYPE,
  MOCK_LANDING_TEMPLATE_TYPE,
  mockCtaModuleDocument,
  mockLandingPageDocument,
  mockModuleMember,
  mockReference,
} from '@platform/testing/content-editor/page-editor-fixtures';
import {
  mockPageTemplateOption,
  mockPageTemplates,
} from '@platform/testing/content-editor/page-template-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { mockReferenceCandidate } from '@platform/testing/content-editor/reference-fixtures';
import { inContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import {
  act,
  renderWithIntl,
  screen,
  waitFor,
  within,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import { mockSearchParams } from '@platform/testing/search-params';
import { ACTION_OUTCOME } from '@shinefold/config';
import { TEMPLATE_FIELD, TITLE_FIELD } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentDocument } from '@shinefold/config/types';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { PageEditorCards } from './page-editor-cards';

vi.mock('@platform/i18n/base-navigation');

const cardsFaker = createMockFaker(9033);

const MOCK_TEMPLATE = mockPageTemplateOption();
const MOCK_HERO_TEMPLATE = mockPageTemplateOption({ hasHero: true });
const MOCK_OTHER_PAGE_COUNT = 2;
const MOCK_SHARED_TEMPLATE = mockPageTemplateOption({
  otherPageCount: MOCK_OTHER_PAGE_COUNT,
});
const MOCK_CTA_TITLE = cardsFaker.lorem.words(2);
const MOCK_CTA = mockReferenceCandidate({
  type: MOCK_CTA_MODULE_TYPE,
  title: MOCK_CTA_TITLE,
});
const MOCK_FAQ = mockReferenceCandidate({
  type: MOCK_FAQ_MODULE_TYPE,
  status: CONTENT_DOCUMENT_STATUS.DRAFT,
});
const MOCK_CTA_MEMBER = mockModuleMember(MOCK_CTA_MODULE_TYPE, MOCK_CTA.id);
const MOCK_FAQ_MEMBER = mockModuleMember(MOCK_FAQ_MODULE_TYPE, MOCK_FAQ.id);
const MOCK_CTA_MODULE = mockCtaModuleDocument({
  _id: MOCK_CTA.id,
  title: MOCK_CTA_TITLE,
});
const MOCK_SHARED_PAGES = [
  {
    id: mockPageId(),
    type: MOCK_LANDING_TEMPLATE_TYPE,
    title: cardsFaker.lorem.words(2),
  },
  {
    id: mockPageId(),
    type: MOCK_LANDING_TEMPLATE_TYPE,
    title: cardsFaker.lorem.words(2),
  },
];
const MOCK_SECTION_EDIT = cardsFaker.string.alpha(1);
const MOCK_EDITED_CTA_SAVE = {
  document: {
    ...MOCK_CTA_MODULE,
    title: `${MOCK_CTA_TITLE}${MOCK_SECTION_EDIT}`,
  },
  revision: MOCK_CONTENT_REVISION,
};
const pageEditorCopy = makeEnTranslator('pageEditor');
const sectionsCopy = makeEnTranslator('moduleSectionsField');
const templateEditorCopy = makeEnTranslator('templateEditor');
const listCopy = makeEnTranslator('sortableListField');
const ownerOnlyCopy = makeEnTranslator('contentEditor.ownerOnly');
const landingFields = messages.contentModel.page_landing.fields;
const headingCopy = messages.contentModel.pageHeadingBlock.fields;
const MODULE_TITLE_NAME = {
  name: messages.contentModel.module_cta.fields.title.label,
};
const TEMPLATE_SECTIONS_NAME = {
  name: messages.contentModel.template_landing.fields.modules.label,
};

const templateNameCopy = makeEnTranslator('templateList.pageTemplateName');
const MOCK_TYPED_TITLE = cardsFaker.string.alpha(4);
const MOCK_OWN_TEMPLATE_NAME = cardsFaker.lorem.words(3);

const mockTemplateDocument = (
  id: string,
  title: string = cardsFaker.lorem.words(2),
): TContentDocument => ({
  _id: id,
  _type: MOCK_LANDING_TEMPLATE_TYPE,
  [TITLE_FIELD]: title,
  modules: [MOCK_CTA_MEMBER, MOCK_FAQ_MEMBER],
});

const loadedDocument = (id: string, templateTitle?: string) => ({
  outcome: ACTION_OUTCOME.SUCCESS,
  loaded: mockContentEditorDocument({
    document:
      id === MOCK_CTA.id
        ? MOCK_CTA_MODULE
        : mockTemplateDocument(id, templateTitle),
  }),
  referencedDocuments: { [MOCK_CTA.id]: MOCK_CTA, [MOCK_FAQ.id]: MOCK_FAQ },
});
const MOCK_MODULE_SEARCH = `${CONTENT_EDITOR_SEARCH_PARAM.MODULE}=${MOCK_CTA_MEMBER._key}`;

let user: UserEvent;
let loadDocument: ReturnType<
  typeof vi.fn<TInPlaceDocumentActions['loadDocument']>
>;
let saveInPlace: ReturnType<typeof mockSaveContentDraft>;
let savePage: ReturnType<typeof mockSaveContentDraft>;
let focusModule: (moduleId?: string) => void;

const renderCards = ({
  templateId = MOCK_TEMPLATE.id,
  modulePages = {},
  viewer,
  page = {},
}: {
  templateId?: string;
  modulePages?: TModulePages;
  viewer?: typeof EDITOR_CONTENT_VIEWER;
  page?: Partial<TContentDocument>;
} = {}) => {
  const form = inContentDocumentForm(
    <InPlaceDocumentsContext
      value={{
        loadDocument,
        saveDraft: (_id, input) => saveInPlace(input),
      }}
    >
      <ModuleSectionFocusContext value={focusModule}>
        <ModuleSectionUsesContext value={{}}>
          <PageEditorCards
            templates={mockPageTemplates([
              MOCK_TEMPLATE,
              MOCK_HERO_TEMPLATE,
              MOCK_SHARED_TEMPLATE,
            ])}
            modulePages={modulePages}
          />
        </ModuleSectionUsesContext>
      </ModuleSectionFocusContext>
    </InPlaceDocumentsContext>,
    {
      saveDraft: savePage,
      document: mockLandingPageDocument({
        ...page,
        [TEMPLATE_FIELD]: mockReference(templateId),
      }),
    },
  );

  return renderWithIntl(
    viewer ? (
      <ContentViewerProvider value={viewer}>{form}</ContentViewerProvider>
    ) : (
      form
    ),
  );
};

beforeEach(() => {
  user = userEvent.setup();
  saveInPlace = mockSaveContentDraft();
  savePage = mockSaveContentDraft();
  focusModule = vi.fn();
  loadDocument = vi.fn<TInPlaceDocumentActions['loadDocument']>(async (id) =>
    loadedDocument(id),
  );
  window.history.replaceState(null, '', window.location.pathname);
});

const sectionList = async () =>
  within(await screen.findByRole('list', TEMPLATE_SECTIONS_NAME));

const editButton = () =>
  screen.findByRole('button', {
    name: listCopy('editItem', { title: MOCK_CTA_TITLE }),
  });

const openSection = async () => {
  await user.click(await editButton());
  return screen.findByRole('region', { name: MOCK_CTA_TITLE });
};

const headingField = () =>
  screen.getByRole('textbox', { name: headingCopy.heading.label });

describe(`<${PageEditorCards.name}/>`, () => {
  describe('on a page', () => {
    beforeEach(async () => {
      renderCards();
      await sectionList();
    });

    it('shows Page, Hero and sections, and SEO, and no sections of its own', () => {
      const cardTitles = screen
        .getAllByRole('heading', { level: 2 })
        .map(({ textContent }) => textContent);

      expect(cardTitles).toEqual([
        pageEditorCopy('pageCard'),
        pageEditorCopy('heroAndSections'),
        pageEditorCopy('searchAndSharing'),
      ]);
    });

    it('names the template and says only this page uses it', () => {
      const from = screen.getByText(
        pageEditorCopy('templateOnlyThisPage', {
          template: MOCK_TEMPLATE.title!,
        }),
      );
      const editTemplate = screen.getByRole('link', {
        name: pageEditorCopy('editTemplate'),
      });

      expect(from).toBeInTheDocument();
      expect(editTemplate).toHaveAttribute('href', MOCK_TEMPLATE.editHref);
    });

    it('lists the template’s sections in the order the site shows them', async () => {
      const rows = (await sectionList()).getAllByRole('listitem');
      const [ctaRow, faqRow] = rows;

      expect(loadDocument).toHaveBeenCalledWith(MOCK_TEMPLATE.id);
      expect(rows).toHaveLength(2);
      expect(ctaRow).toHaveTextContent(MOCK_CTA_TITLE);
      expect(faqRow).toHaveTextContent(MOCK_FAQ.title!);
    });

    it('shows the Page card’s fields, described, without a way to fold it', () => {
      const foldPage = screen.queryByRole('button', {
        name: pageEditorCopy('pageCard'),
      });
      const title = screen.getByRole('textbox', {
        name: landingFields.title.label,
      });
      const addressLabel = screen.getByText(landingFields.slug.label);

      expect(foldPage).not.toBeInTheDocument();
      expect(title).toBeVisible();
      expect(title).toHaveAccessibleDescription(pageEditorCopy('titleHint'));
      expect(addressLabel).toBeVisible();
      expect(headingField()).toBeVisible();
    });

    it('says nothing of a hero under Heading', () => {
      expect(headingField()).not.toHaveAccessibleDescription(
        expect.stringContaining(pageEditorCopy('headingCoveredByHero')),
      );
    });

    describe('with a section opened', () => {
      let panel: HTMLElement;
      let title: HTMLElement;

      beforeEach(async () => {
        panel = await openSection();
        title = await within(panel).findByRole('textbox', MODULE_TITLE_NAME);
      });

      it('shows the section’s form in place of the cards and outlines it', async () => {
        const pageCard = screen.queryByRole('heading', {
          name: pageEditorCopy('pageCard'),
        });

        expect(title).toBeVisible();
        expect(pageCard).not.toBeInTheDocument();
        expect(focusModule).toHaveBeenLastCalledWith(MOCK_CTA.id);
      });

      it('puts the open section in the address', () => {
        const linked = new URLSearchParams(window.location.search).get(
          CONTENT_EDITOR_SEARCH_PARAM.MODULE,
        );

        expect(linked).toBe(MOCK_CTA_MEMBER._key);
      });

      it.each([
        ['Back', () => pageEditorCopy('heroAndSections')],
        ['Done', () => pageEditorCopy('done')],
      ])(
        'returns to the cards on %s with focus on the row',
        async (_label, name) => {
          const back = screen.getByRole('button', { name: name() });

          await user.click(back);
          const edit = await editButton();

          await waitFor(() => expect(edit).toHaveFocus());
          expect(focusModule).toHaveBeenLastCalledWith(undefined);
          expect(window.location.search).toBe('');
        },
      );

      describe('with an edit typed', () => {
        beforeEach(async () => {
          await user.type(title, MOCK_SECTION_EDIT);
        });

        it('saves the edit to the section, not the page', async () => {
          await user.tab();

          await waitFor(() =>
            expect(saveInPlace).toHaveBeenCalledWith(MOCK_EDITED_CTA_SAVE),
          );
          expect(savePage).not.toHaveBeenCalled();
        });

        it('saves the edit before removing the section', async () => {
          const remove = within(panel).getByRole('button', {
            name: pageEditorCopy('removeFromTemplate'),
          });

          await user.click(remove);
          const rows = (await sectionList()).getAllByRole('listitem');

          expect(saveInPlace).toHaveBeenCalledWith(MOCK_EDITED_CTA_SAVE);
          expect(rows).toHaveLength(1);
        });
      });

      it('keeps the section when its pending edit cannot save', async () => {
        saveInPlace.mockRejectedValueOnce(new Error());
        await user.type(title, MOCK_SECTION_EDIT);
        const remove = within(panel).getByRole('button', {
          name: pageEditorCopy('removeFromTemplate'),
        });

        await user.click(remove);

        await waitFor(() => expect(saveInPlace).toHaveBeenCalled());
        expect(panel).toBeInTheDocument();
      });

      it('removes the section from the template and goes back', async () => {
        const remove = within(panel).getByRole('button', {
          name: pageEditorCopy('removeFromTemplate'),
        });

        await user.click(remove);
        const rows = (await sectionList()).getAllByRole('listitem');

        expect(rows).toHaveLength(1);
        expect(rows[0]).toHaveTextContent(MOCK_FAQ.title!);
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

          expect(sectionNavigation).not.toBeInTheDocument();
        });
      });
    });
  });

  it('names the pages that change with a shared section', async () => {
    renderCards({ modulePages: { [MOCK_CTA.id]: MOCK_SHARED_PAGES } });

    const panel = await openSection();

    expect(panel).toHaveTextContent(
      sectionsCopy('usedOn', { count: MOCK_SHARED_PAGES.length }),
    );
    MOCK_SHARED_PAGES.forEach(({ title }) =>
      expect(panel).toHaveTextContent(title),
    );
  });

  it('opens the section named in the address', async () => {
    mockSearchParams(MOCK_MODULE_SEARCH);
    renderCards();

    const panel = await screen.findByRole('region', { name: MOCK_CTA_TITLE });

    expect(panel).toBeInTheDocument();
  });

  it('shows the cards when the address names a section of a template that cannot load', async () => {
    loadDocument.mockRejectedValue(new Error());
    mockSearchParams(MOCK_MODULE_SEARCH);
    renderCards();

    await waitFor(() => expect(loadDocument).toHaveBeenCalled());
    const pageCard = screen.getByRole('heading', {
      name: pageEditorCopy('pageCard'),
    });

    expect(pageCard).toBeVisible();
  });

  it('says how many other pages share the template', async () => {
    renderCards({ templateId: MOCK_SHARED_TEMPLATE.id });
    await sectionList();
    const from = screen.getByText(
      pageEditorCopy('templateShared', {
        template: MOCK_SHARED_TEMPLATE.title!,
        count: MOCK_OTHER_PAGE_COUNT,
      }),
    );

    expect(from).toBeInTheDocument();
  });

  it('says under Heading that readers see the template’s hero instead', async () => {
    renderCards({ templateId: MOCK_HERO_TEMPLATE.id });
    await sectionList();

    expect(headingField()).toHaveAccessibleDescription(
      expect.stringContaining(pageEditorCopy('headingCoveredByHero')),
    );
  });

  it('shows another template’s sections once it is chosen', async () => {
    renderCards();
    await sectionList();
    const templateSelect = screen.getByRole('combobox', {
      name: templateEditorCopy('template'),
    });

    await user.click(templateSelect);
    const heroTemplate = await screen.findByRole('option', {
      name: new RegExp(MOCK_HERO_TEMPLATE.title!),
    });
    await user.click(heroTemplate);

    await waitFor(() =>
      expect(loadDocument).toHaveBeenLastCalledWith(MOCK_HERO_TEMPLATE.id),
    );
    expect(headingField()).toHaveAccessibleDescription(
      expect.stringContaining(pageEditorCopy('headingCoveredByHero')),
    );
  });

  describe('on a new page with an untitled template', () => {
    const titleField = () =>
      screen.getByRole('textbox', { name: landingFields.title.label });

    const typeTitle = async () => {
      await user.type(titleField(), MOCK_TYPED_TITLE);
      await user.tab();
    };

    const renderNewPage = async ({
      templateId = MOCK_TEMPLATE.id,
      viewer,
    }: {
      templateId?: string;
      viewer?: typeof EDITOR_CONTENT_VIEWER;
    } = {}) => {
      renderCards({ templateId, viewer, page: { [TITLE_FIELD]: undefined } });
      await sectionList();
    };

    const renamedTemplateSave = () =>
      expect.objectContaining({
        document: expect.objectContaining({
          [TITLE_FIELD]: templateNameCopy('named', { title: MOCK_TYPED_TITLE }),
        }),
      });

    const expectNoTemplateSave = async () => {
      await waitFor(() => expect(savePage).toHaveBeenCalled());
      await act(() => vi.advanceTimersByTimeAsync(CONTENT_DRAFT_SAVE_DELAY_MS));
      expect(saveInPlace).not.toHaveBeenCalled();
    };

    beforeEach(() => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      loadDocument.mockImplementation(async (id) =>
        loadedDocument(id, templateNameCopy('untitled')),
      );
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('names the template after the page’s title when only this page uses it', async () => {
      await renderNewPage();
      await typeTitle();

      await waitFor(() =>
        expect(saveInPlace).toHaveBeenCalledWith(renamedTemplateSave()),
      );
    });

    it('names the template after a title typed before the template loaded', async () => {
      const { promise: templateLoaded, resolve: loadTemplate } =
        Promise.withResolvers<ReturnType<typeof loadedDocument>>();
      loadDocument.mockReturnValueOnce(templateLoaded);
      renderCards({ page: { [TITLE_FIELD]: undefined } });
      await typeTitle();

      loadTemplate(
        loadedDocument(MOCK_TEMPLATE.id, templateNameCopy('untitled')),
      );

      await waitFor(
        () => expect(saveInPlace).toHaveBeenCalledWith(renamedTemplateSave()),
        { timeout: CONTENT_DRAFT_SAVE_DELAY_MS * 2 },
      );
    });

    it('keeps the name of a template other pages share', async () => {
      await renderNewPage({ templateId: MOCK_SHARED_TEMPLATE.id });
      await typeTitle();

      await expectNoTemplateSave();
    });

    it('keeps a name the owner gave the template', async () => {
      loadDocument.mockImplementation(async (id) =>
        loadedDocument(id, MOCK_OWN_TEMPLATE_NAME),
      );
      await renderNewPage();
      await typeTitle();

      await expectNoTemplateSave();
    });

    it('leaves the template alone for an editor, who can only view it', async () => {
      await renderNewPage({ viewer: EDITOR_CONTENT_VIEWER });
      await typeTitle();

      await expectNoTemplateSave();
    });
  });

  describe('for an editor', () => {
    const renderForEditor = async () => {
      renderCards({ viewer: EDITOR_CONTENT_VIEWER });
      await sectionList();
    };

    it('opens no section from the address', async () => {
      mockSearchParams(MOCK_MODULE_SEARCH);
      await renderForEditor();
      const panel = screen.queryByRole('region', { name: MOCK_CTA_TITLE });

      expect(panel).not.toBeInTheDocument();
    });

    it('shows the template’s sections with no way to change them', async () => {
      await renderForEditor();
      const rowButtons = (await sectionList()).queryAllByRole('button');
      const notice = screen.getByText(
        ownerOnlyCopy('notice', {
          section: ownerOnlyCopy('sections.TEMPLATES'),
        }),
      );

      expect(rowButtons).toEqual([]);
      expect(notice).toBeInTheDocument();
    });
  });
});

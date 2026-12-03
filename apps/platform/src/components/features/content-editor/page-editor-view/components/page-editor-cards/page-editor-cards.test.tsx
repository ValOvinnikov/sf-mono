import { DraftSaveStatus } from '@platform/components/features/content-editor/editor-header-actions/components/draft-save-status/draft-save-status';
import { InPlaceDocumentsContext } from '@platform/components/features/content-editor/fields/in-place-document';
import {
  ModuleSectionFocusContext,
  ModuleSectionUsesContext,
} from '@platform/components/features/content-editor/fields/module-sections-field';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { CONTENT_SAVE_STATUS_TEST_ID } from '@platform/constants/content-editor';
import messages from '@platform/i18n/messages/en.json';
import { mockChangedElsewhere } from '@platform/testing/content-editor/editor-view-fixtures';
import {
  MOCK_CONTENT_MODEL_CONTEXT,
  MOCK_CONTENT_REVISION,
  mockSaveContentDraft,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_FAQ_MODULE_TYPE,
  MOCK_PRICING_MODULE_TYPE,
  mockCtaModuleDocument,
  mockInPlaceActions,
  mockLandingPageDocument,
  mockModuleMember,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import {
  mockContentReferences,
  mockReferenceCandidate,
} from '@platform/testing/content-editor/reference-fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { createMockFaker } from '@platform/testing/mock-faker';
import { MODULE_PACK } from '@shinefold/config/constants';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { PageEditorCards } from './page-editor-cards';

vi.mock('@platform/i18n/base-navigation');

const cardsFaker = createMockFaker(8481);

const MOCK_TEMPLATE_CARD = cardsFaker.lorem.words(3);
const MOCK_USE_COUNT = 3;
const MOCK_CTA_TITLE = cardsFaker.lorem.words(2);
const MOCK_CTA = mockReferenceCandidate({
  type: MOCK_CTA_MODULE_TYPE,
  title: MOCK_CTA_TITLE,
});
const MOCK_FAQ = mockReferenceCandidate({ type: MOCK_FAQ_MODULE_TYPE });
const MOCK_PRICING_ID = mockPageId();
const pageEditorCopy = makeEnTranslator('pageEditor');
const sectionsCopy = makeEnTranslator('moduleSectionsField');
const formCopy = makeEnTranslator('contentDocumentForm');
const listCopy = makeEnTranslator('sortableListField');
const landingFields = messages.contentModel.page_landing.fields;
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

let user: UserEvent;
let inPlace: ReturnType<typeof mockInPlaceActions>;
let savePage: ReturnType<typeof mockSaveContentDraft>;
let focusModule: (moduleId?: string) => void;

beforeEach(() => {
  user = userEvent.setup();
  inPlace = mockInPlaceActions(MOCK_CTA_MODULE);
  savePage = mockSaveContentDraft();
  focusModule = vi.fn();
  renderInContentDocumentForm(
    <InPlaceDocumentsContext value={inPlace}>
      <ModuleSectionFocusContext value={focusModule}>
        <ModuleSectionUsesContext value={{ [MOCK_CTA.id]: MOCK_USE_COUNT }}>
          <DraftSaveStatus />
          <PageEditorCards templateSections={<p>{MOCK_TEMPLATE_CARD}</p>} />
        </ModuleSectionUsesContext>
      </ModuleSectionFocusContext>
    </InPlaceDocumentsContext>,
    {
      saveDraft: savePage,
      document: mockLandingPageDocument({
        modules: [
          mockModuleMember(MOCK_CTA_MODULE_TYPE, MOCK_CTA.id),
          mockModuleMember(MOCK_FAQ_MODULE_TYPE, MOCK_FAQ.id),
          mockModuleMember(MOCK_PRICING_MODULE_TYPE, MOCK_PRICING_ID),
        ],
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
});

const sectionRows = () =>
  within(
    screen.getByRole('list', { name: landingFields.modules.label }),
  ).getAllByRole('listitem');

const openFirstSection = async () => {
  const [firstEdit] = screen.getAllByRole('button', {
    name: listCopy('edit'),
  });
  await user.click(firstEdit!);
  return screen.findByRole('textbox', MODULE_TITLE_NAME);
};

const editFirstSection = async () => {
  const title = await openFirstSection();
  await user.type(title, MOCK_SECTION_EDIT);
  await user.tab();
};

const saveStatus = () => screen.getByTestId(CONTENT_SAVE_STATUS_TEST_ID);

describe(`<${PageEditorCards.name}/>`, () => {
  it('shows the template’s card before the page’s own sections', () => {
    const templateCard = screen.getByText(MOCK_TEMPLATE_CARD);
    const sectionsHeading = screen.getByRole('heading', {
      name: pageEditorCopy('sections'),
    });
    const sectionCount = screen.getByText(
      pageEditorCopy('sectionCount', { count: 3 }),
    );

    expect(templateCard).toBeInTheDocument();
    expect(sectionsHeading).toBeInTheDocument();
    expect(sectionCount).toBeInTheDocument();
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

  it('marks a section outside the plan with the plan’s reason', () => {
    const reason = screen.getByText(
      messages.contentModel.rules.MODULES_ENTITLED,
    );

    expect(reason).toBeInTheDocument();
  });

  describe('a section opened in place', () => {
    it('loads the section, shows its form and outlines it in the preview', async () => {
      const title = await openFirstSection();

      expect(inPlace.loadDocument).toHaveBeenCalledExactlyOnceWith(MOCK_CTA.id);
      expect(title).toBeVisible();
      expect(focusModule).toHaveBeenLastCalledWith(MOCK_CTA.id);
    });

    it.each([
      ['Close', 0],
      ['×', 1],
    ])('folds on %s and clears the outline', async (_label, index) => {
      await openFirstSection();
      const closeButton = screen.getAllByRole('button', {
        name: listCopy('close'),
      })[index];

      await user.click(closeButton!);
      const title = screen.queryByRole('textbox', MODULE_TITLE_NAME);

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

    it('says it couldn’t save a section and saves it on Retry', async () => {
      inPlace.saveDraft.mockRejectedValueOnce(new Error());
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

  describe('with Page details and Search and sharing', () => {
    let showButtons: HTMLElement[];

    beforeEach(() => {
      showButtons = [
        pageEditorCopy('details'),
        pageEditorCopy('searchAndSharing'),
      ].map((title) =>
        screen.getByRole('button', {
          name: formCopy('showSection', { title }),
        }),
      );
    });

    it('starts both folded', () => {
      showButtons.forEach((show) =>
        expect(show).toHaveAttribute(ARIA_ATTRIBUTE.EXPANDED, String(false)),
      );
    });

    it('shows no section navigation setting once opened', async () => {
      for (const show of showButtons) {
        await user.click(show);
      }
      const parentLabel = screen.getByText(landingFields.parent.label);
      const sectionNavigation = screen.queryByText(
        landingFields.sectionNavigation.label,
      );
      const showSectionNavigation = screen.queryByText(
        landingFields.showSectionNavigation.label,
      );

      expect(parentLabel).toBeInTheDocument();
      expect(sectionNavigation).not.toBeInTheDocument();
      expect(showSectionNavigation).not.toBeInTheDocument();
    });
  });
});

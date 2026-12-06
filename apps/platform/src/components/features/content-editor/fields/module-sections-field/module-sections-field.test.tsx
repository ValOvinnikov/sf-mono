import { ContentField } from '@platform/components/features/content-editor/content-document-form';
import { DraftSaveStatus } from '@platform/components/features/content-editor/editor-header-actions/components/draft-save-status/draft-save-status';
import { InPlaceDocumentsContext } from '@platform/components/features/content-editor/fields/in-place-document';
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
  MOCK_LANDING_TEMPLATE_TYPE,
  MOCK_PRICING_MODULE_TYPE,
  mockCtaModuleDocument,
  mockInPlaceActions,
  mockModuleMember,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import {
  mockContentReferences,
  mockReferenceCandidate,
} from '@platform/testing/content-editor/reference-fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { act, screen, waitFor, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import {
  CONTENT_RULE,
  MODULE_PACK,
  RULE_LEVEL,
} from '@shinefold/config/constants';
import { MODULES_FIELD } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { ModuleSectionFocusContext } from './module-section-focus-context';
import { ModuleSectionUsesContext } from './module-section-uses-context';
import { ModuleSectionsField } from './module-sections-field';

const fieldFaker = createMockFaker(90332);

const MOCK_USE_COUNT = 3;
const MOCK_CTA_TITLE = fieldFaker.lorem.words(2);
const MOCK_CTA = mockReferenceCandidate({
  type: MOCK_CTA_MODULE_TYPE,
  title: MOCK_CTA_TITLE,
});
const MOCK_FAQ = mockReferenceCandidate({
  type: MOCK_FAQ_MODULE_TYPE,
  status: CONTENT_DOCUMENT_STATUS.DRAFT,
});
const MOCK_PRICING_ID = mockPageId();
const MOCK_CTA_MODULE = mockCtaModuleDocument({
  _id: MOCK_CTA.id,
  title: MOCK_CTA_TITLE,
});
const MOCK_SECTION_EDIT = fieldFaker.string.alpha(1);
const MOCK_SAVED_BY = fieldFaker.person.fullName();
const sectionsCopy = makeEnTranslator('moduleSectionsField');
const listCopy = makeEnTranslator('sortableListField');
const rulesCopy = makeEnTranslator('contentModel.rules');
const MODULE_TITLE_NAME = {
  name: messages.contentModel.module_cta.fields.title.label,
};
const {
  saveStatus: SAVE_STATUS,
  status: STATUS,
  changedElsewhere: ELSEWHERE,
} = messages.contentEditor;
const [DRAFT_SAVED_PREFIX = ''] = SAVE_STATUS.SAVED.split('{time}');

let user: UserEvent;
let inPlace: ReturnType<typeof mockInPlaceActions>;
let saveTemplate: ReturnType<typeof mockSaveContentDraft>;
let focusModule: (moduleId?: string) => void;

beforeEach(() => {
  user = userEvent.setup();
  inPlace = mockInPlaceActions(MOCK_CTA_MODULE);
  saveTemplate = mockSaveContentDraft();
  focusModule = vi.fn();
  renderInContentDocumentForm(
    <InPlaceDocumentsContext value={inPlace}>
      <ModuleSectionFocusContext value={focusModule}>
        <ModuleSectionUsesContext value={{ [MOCK_CTA.id]: MOCK_USE_COUNT }}>
          <DraftSaveStatus />
          <ContentField path={[MODULES_FIELD]} />
        </ModuleSectionUsesContext>
      </ModuleSectionFocusContext>
    </InPlaceDocumentsContext>,
    {
      saveDraft: saveTemplate,
      document: {
        _id: mockPageId(),
        _type: MOCK_LANDING_TEMPLATE_TYPE,
        [MODULES_FIELD]: [
          mockModuleMember(MOCK_CTA_MODULE_TYPE, MOCK_CTA.id),
          mockModuleMember(MOCK_FAQ_MODULE_TYPE, MOCK_FAQ.id),
          mockModuleMember(MOCK_PRICING_MODULE_TYPE, MOCK_PRICING_ID),
        ],
      },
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

const sectionList = () =>
  within(
    screen.getByRole('list', {
      name: messages.contentModel.template_landing.fields.modules.label,
    }),
  );

const sectionRows = () => sectionList().getAllByRole('listitem');

const openFirstSection = async () => {
  const edit = screen.getByRole('button', {
    name: listCopy('editItem', { title: MOCK_CTA_TITLE }),
  });
  await user.click(edit);
  return sectionList().findByRole('textbox', MODULE_TITLE_NAME);
};

const typeInFirstSection = async () => {
  await user.type(await openFirstSection(), MOCK_SECTION_EDIT);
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

const MOCK_EDITED_CTA_SAVE = {
  document: {
    ...MOCK_CTA_MODULE,
    title: `${MOCK_CTA_TITLE}${MOCK_SECTION_EDIT}`,
  },
  revision: MOCK_CONTENT_REVISION,
};

describe(`<${ModuleSectionsField.name}/>`, () => {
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

  it('saves an edit to the section, not the template, and shows it changed', async () => {
    await editFirstSection();
    const changedBadge = await screen.findByText(STATUS.CHANGED);

    expect(inPlace.saveDraft).toHaveBeenCalledExactlyOnceWith(
      MOCK_CTA.id,
      MOCK_EDITED_CTA_SAVE,
    );
    expect(saveTemplate).not.toHaveBeenCalled();
    expect(saveStatus()).toHaveTextContent(DRAFT_SAVED_PREFIX);
    expect(changedBadge).toBeInTheDocument();
  });

  describe('when a section’s save fails', () => {
    beforeEach(() => {
      inPlace.saveDraft.mockRejectedValueOnce(new Error());
    });

    it('says it couldn’t save and saves it on Retry', async () => {
      await editFirstSection();
      const failedStatus = saveStatus().textContent;
      const retryButton = await screen.findByRole('button', {
        name: SAVE_STATUS.retry,
      });

      await user.click(retryButton);

      expect(failedStatus).toContain(SAVE_STATUS.FAILED);
      expect(inPlace.saveDraft).toHaveBeenCalledTimes(2);
      await waitFor(() =>
        expect(saveStatus()).toHaveTextContent(DRAFT_SAVED_PREFIX),
      );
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
    expect(inPlace.saveDraft).toHaveBeenCalledWith(
      MOCK_CTA.id,
      MOCK_EDITED_CTA_SAVE,
    );
  });
});

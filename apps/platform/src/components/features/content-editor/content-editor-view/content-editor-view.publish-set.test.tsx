import { InPlaceDocumentsContext } from '@platform/components/features/content-editor/fields/in-place-document';
import {
  ModuleSectionFocusContext,
  ModuleSectionUsesContext,
} from '@platform/components/features/content-editor/fields/module-sections-field';
import { PageEditorCards } from '@platform/components/features/content-editor/page-editor-view/components/page-editor-cards/page-editor-cards';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import messages from '@platform/i18n/messages/en.json';
import type { TPublishSetActions } from '@platform/server/content/publish-set/publish-set-types';
import {
  mockContentEditorDocument,
  mockContentEditorViewProps,
  mockLoadContentDraft,
} from '@platform/testing/content-editor/editor-view-fixtures';
import {
  MOCK_CONTENT_MODEL_CONTEXT,
  MOCK_CONTENT_REVISION,
} from '@platform/testing/content-editor/fixtures';
import { mockUsePages } from '@platform/testing/content-editor/module-row-fixtures';
import {
  mockInPlaceActions,
  mockLandingPageDocument,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockContentProblem } from '@platform/testing/content-editor/problem-fixtures';
import {
  MOCK_SECTION_DOCUMENT,
  MOCK_SECTION_ID,
  MOCK_SECTION_MEMBER,
  MOCK_SECTION_TITLE,
  mockPublishSetActions,
} from '@platform/testing/content-editor/publish-set-fixtures';
import {
  mockContentReferences,
  mockReferenceCandidate,
} from '@platform/testing/content-editor/reference-fixtures';
import { mockSharedChange } from '@platform/testing/content-editor/shared-change-fixtures';
import {
  customRender,
  screen,
  waitFor,
  within,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { ACTION_OUTCOME } from '@shinefold/config';
import { MODULE_PACK } from '@shinefold/config/constants';
import { MODULES_FIELD, TITLE_FIELD } from '@shinefold/config/content-model';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { ContentEditorView } from './content-editor-view';

vi.mock('@platform/i18n/base-navigation');

const t = makeEnTranslator('contentEditor.publish');
const listCopy = makeEnTranslator('sortableListField');
const SECTION_TITLE_NAME = {
  name: messages.contentModel.module_cta.fields.title.label,
};
const SECTION_PROBLEM_NAME = {
  name: t('problemLink', {
    card: MOCK_SECTION_TITLE,
    field: SECTION_TITLE_NAME.name,
  }),
};
const MOCK_PAGE = mockLandingPageDocument({ modules: [MOCK_SECTION_MEMBER] });
const MOCK_VIEW_PROPS = mockContentEditorViewProps();
const PUBLISH_NAME = { name: t('publishAction') };
const RETRY_NAME = { name: messages.contentEditor.saveStatus.retry };
const SECTIONS_NAME = {
  name: messages.contentModel.page_landing.fields.modules.label,
};

let user: UserEvent;
let publishSet: ReturnType<typeof mockPublishSetActions>;
let inPlace: ReturnType<typeof mockInPlaceActions>;
let loadDraft: ReturnType<typeof mockLoadContentDraft>;

const renderView = customRender(ContentEditorView, MOCK_VIEW_PROPS);

const setup = (publishActions: TPublishSetActions = publishSet) =>
  renderView({
    loaded: mockContentEditorDocument({ document: MOCK_PAGE }),
    actions: {
      ...MOCK_VIEW_PROPS.actions,
      loadDraft,
      publishSet: publishActions,
    },
    setup: {
      ...MOCK_VIEW_PROPS.setup,
      context: {
        ...MOCK_CONTENT_MODEL_CONTEXT,
        entitledModulePacks: [MODULE_PACK.CORE],
      },
      references: mockContentReferences({
        [MOCK_SECTION_ID]: mockReferenceCandidate({
          id: MOCK_SECTION_ID,
          type: MOCK_SECTION_DOCUMENT._type,
          title: MOCK_SECTION_TITLE,
          status: CONTENT_DOCUMENT_STATUS.CHANGED,
        }),
      }),
    },
    children: (
      <InPlaceDocumentsContext value={inPlace}>
        <ModuleSectionFocusContext value={vi.fn()}>
          <ModuleSectionUsesContext value={{}}>
            <PageEditorCards
              templateSections={undefined}
              hasTemplateHero={false}
            />
          </ModuleSectionUsesContext>
        </ModuleSectionFocusContext>
      </InPlaceDocumentsContext>
    ),
  });

const findSectionTitle = () =>
  within(screen.getByRole('list', SECTIONS_NAME)).findByRole(
    'textbox',
    SECTION_TITLE_NAME,
  );

const pressPublish = async () => {
  const [publish] = screen.getAllByRole('button', PUBLISH_NAME);
  await user.click(publish!);
};

beforeEach(() => {
  user = userEvent.setup();
  publishSet = mockPublishSetActions();
  inPlace = mockInPlaceActions(MOCK_SECTION_DOCUMENT);
  loadDraft = mockLoadContentDraft(
    mockContentEditorDocument({ document: MOCK_PAGE }),
  );
});

describe(`<${ContentEditorView.name}/> publishing a page with its sections`, () => {
  it('publishes when only a section has a draft', async () => {
    setup();

    await pressPublish();

    expect(publishSet.publish).toHaveBeenCalledExactlyOnceWith({
      revision: MOCK_CONTENT_REVISION,
      memberRevisions: {},
      isEverywhere: false,
    });
  });

  it('holds the publish while an open section can’t save', async () => {
    inPlace.saveDraft.mockRejectedValue(new Error());
    setup();
    const edit = screen.getByRole('button', {
      name: listCopy('editItem', { title: MOCK_SECTION_TITLE }),
    });
    await user.click(edit);
    const sectionTitle = await findSectionTitle();
    await user.type(sectionTitle, MOCK_SECTION_TITLE);
    await user.tab();
    await screen.findByRole('button', RETRY_NAME);
    const attempts = inPlace.saveDraft.mock.calls.length;

    await pressPublish();

    await waitFor(() =>
      expect(inPlace.saveDraft).toHaveBeenCalledTimes(attempts + 1),
    );
    await screen.findByRole('button', RETRY_NAME);
    expect(publishSet.publish).not.toHaveBeenCalled();
  });

  describe('when a changed section is live on another page', () => {
    beforeEach(async () => {
      publishSet.publish.mockResolvedValueOnce({
        outcome: ACTION_OUTCOME.REFUSED,
        reason: CONTENT_PUBLISH_REFUSAL.SHARED_CHANGES,
        sharedChanges: [mockSharedChange()],
      });
      setup();
      await pressPublish();
    });

    it('names the other pages before publishing anything', () => {
      const dialog = screen.getByRole('alertdialog', {
        name: t('sharedTitle', { count: 1 }),
      });

      expect(dialog).toBeVisible();
    });

    it('publishes everywhere when told to', async () => {
      const everywhere = screen.getByRole('button', {
        name: t('publishEverywhere'),
      });

      await user.click(everywhere);

      expect(publishSet.publish).toHaveBeenLastCalledWith(
        expect.objectContaining({ isEverywhere: true }),
      );
      const toast = await screen.findByText(t('publishedToast'));
      expect(toast).toBeVisible();
    });

    it('makes a copy for this page, reloads it and says so', async () => {
      const copy = screen.getByRole('button', { name: t('copyForThisPage') });

      await user.click(copy);

      const toast = await screen.findByText(t('copiedToast'));
      expect(publishSet.copyForThisPage).toHaveBeenCalledOnce();
      expect(toast).toBeVisible();
      expect(loadDraft).toHaveBeenCalledOnce();
    });
  });

  describe('when a section with no copy option is live on other pages', () => {
    beforeEach(async () => {
      publishSet.publish.mockResolvedValueOnce({
        outcome: ACTION_OUTCOME.REFUSED,
        reason: CONTENT_PUBLISH_REFUSAL.SHARED_CHANGES,
        sharedChanges: [mockSharedChange({ pages: mockUsePages(2) })],
      });
      setup({ publish: publishSet.publish });
      await pressPublish();
    });

    it('counts the pages it changes', () => {
      const dialog = screen.getByRole('alertdialog', {
        name: t('sharedEverywhereTitle', { count: 2 }),
      });

      expect(dialog).toBeVisible();
    });

    it('offers no copy for this page', () => {
      const copy = screen.queryByRole('button', {
        name: t('copyForThisPage'),
      });

      expect(copy).not.toBeInTheDocument();
    });

    it('publishes the section everywhere once confirmed', async () => {
      const everywhere = screen.getByRole('button', {
        name: t('publishEverywhere'),
      });

      await user.click(everywhere);

      expect(publishSet.publish).toHaveBeenLastCalledWith(
        expect.objectContaining({ isEverywhere: true }),
      );
    });
  });

  describe('with a problem in a section', () => {
    beforeEach(async () => {
      publishSet.publish.mockResolvedValueOnce({
        outcome: ACTION_OUTCOME.INVALID,
        problems: [
          mockContentProblem([
            MODULES_FIELD,
            { _key: String(MOCK_SECTION_MEMBER._key) },
            TITLE_FIELD,
          ]),
        ],
      });
      setup();
      await pressPublish();
    });

    it('names the problem by its section and field', () => {
      const dialog = screen.getByRole('alertdialog');
      const link = within(dialog).getByRole('button', SECTION_PROBLEM_NAME);

      expect(link).toBeInTheDocument();
    });

    it('opens the section at the field when the problem is chosen', async () => {
      const link = screen.getByRole('button', SECTION_PROBLEM_NAME);

      await user.click(link);

      const sectionTitle = await findSectionTitle();
      await waitFor(() => expect(sectionTitle).toHaveFocus());
    });
  });
});

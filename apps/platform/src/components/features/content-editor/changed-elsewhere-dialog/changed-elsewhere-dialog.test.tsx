import { ContentEditorView } from '@platform/components/features/content-editor/content-editor-view';
import { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { usePathname, useRouter } from '@platform/i18n/base-navigation';
import messages from '@platform/i18n/messages/en.json';
import type { TSaveContentDraftResult } from '@platform/server/content/save-content-draft-action';
import {
  MOCK_DRAFT_NOT_FOUND,
  MOCK_EDITED_LINK_DOCUMENT,
  MOCK_TITLE_EDIT,
  mockContentEditorDocument,
  mockContentEditorViewProps,
  mockCreateContentDocument,
  mockLoadContentDraft,
  typeInLinkTitle,
} from '@platform/testing/content-editor/editor-view-fixtures';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_LINK_TYPE_NAME,
  MOCK_NEXT_CONTENT_REVISION,
  mockLinkDocument,
  mockPublishContent,
  mockSaveContentDraft,
} from '@platform/testing/content-editor/fixtures';
import { MOCK_NEW_DOCUMENT_ID } from '@platform/testing/content-editor/list-fixtures';
import { mockReferenceCandidate } from '@platform/testing/content-editor/reference-fixtures';
import {
  customRender,
  screen,
  waitFor,
  within,
} from '@platform/testing/custom-render';
import { createMockFaker } from '@platform/testing/mock-faker';
import { contentEditorRoutes } from '@platform/utils/content-editor-routes/content-editor-routes';
import { ACTION_OUTCOME } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import type { TContentDocument, TReasonValues } from '@shinefold/config/types';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { createFormatter, createTranslator } from 'next-intl';

import { ChangedElsewhereDialog } from './changed-elsewhere-dialog';

vi.mock('@platform/i18n/base-navigation');

const MINUTE_MS = 60_000;
const COPY = messages.contentEditor.changedElsewhere;
const t = createTranslator({ locale: LOCALE_ISO_CODES.EN, messages });
const dialogFaker = createMockFaker(8417);
const MOCK_OPENED_AT = dialogFaker.date.recent().getTime();
const MOCK_REFUSED_AT = MOCK_OPENED_AT + 15 * MINUTE_MS;
const MOCK_SAVED_AT = MOCK_REFUSED_AT - MINUTE_MS;
const MOCK_CANDIDATE_TITLE = dialogFaker.lorem.words(2);
const MOCK_CANDIDATE = mockReferenceCandidate({ title: MOCK_CANDIDATE_TITLE });
const MOCK_SAVED_BY = dialogFaker.person.fullName();
const MOCK_THEIR_TITLE = dialogFaker.lorem.words(3);
const THEIR_DOCUMENT = mockLinkDocument({
  title: MOCK_THEIR_TITLE,
  internalReference: { _type: 'reference', _ref: MOCK_CANDIDATE.id },
});
const SITE_DETAILS_TYPE = CONTENT_SECTION_EDITORS[CONTENT_SECTION.SITE_DETAILS]
  .types[0] as string;
const SAVED_AGO = createFormatter({
  locale: LOCALE_ISO_CODES.EN,
}).relativeTime(MOCK_SAVED_AT, MOCK_REFUSED_AT);
const LINK_THING = COPY.things.links;
const PUBLISH_NAME = { name: messages.contentEditor.publish.publishAction };
const PUBLISH_FAILED = messages.contentEditor.publish.failed;
const EDITOR_PATH = contentEditorRoutes.dashboardContentDocument(
  CONTENT_SECTION.LINKS,
  MOCK_CONTENT_DOCUMENT_ID,
);
const COPY_PATH = contentEditorRoutes.dashboardContentDocument(
  CONTENT_SECTION.LINKS,
  MOCK_NEW_DOCUMENT_ID,
);
const LIST_PATH = contentEditorRoutes.dashboardContent(CONTENT_SECTION.LINKS);
const { push } = vi.mocked(useRouter)();

const changedElsewhere = (
  values: TReasonValues = { savedAt: MOCK_SAVED_AT, savedBy: MOCK_SAVED_BY },
) =>
  ({
    outcome: ACTION_OUTCOME.REFUSED,
    reason: CONTENT_DRAFT_SAVE_REFUSAL.CHANGED_ELSEWHERE,
    values,
  }) satisfies TSaveContentDraftResult;

const savedByTitle = (thing = LINK_THING) =>
  t('contentEditor.changedElsewhere.savedBy', {
    name: MOCK_SAVED_BY,
    thing,
    time: SAVED_AGO,
  });

const renderView = customRender(
  ContentEditorView,
  mockContentEditorViewProps(),
);

describe(`<${ChangedElsewhereDialog.name}/>`, () => {
  let user: UserEvent;
  let saveDraft: ReturnType<typeof mockSaveContentDraft>;
  let publishContent: ReturnType<typeof mockPublishContent>;
  let loadDraft: ReturnType<typeof mockLoadContentDraft>;
  let createContent: ReturnType<typeof mockCreateContentDocument>;

  const setup = (document: TContentDocument = mockLinkDocument()) => {
    renderView({
      loaded: mockContentEditorDocument({
        document,
        status: CONTENT_DOCUMENT_STATUS.DRAFT,
      }),
      actions: { saveDraft, publishContent, loadDraft, createContent },
    });
    vi.setSystemTime(MOCK_REFUSED_AT);
  };

  const typeInTitle = () => typeInLinkTitle(user);

  const typeARefusedEdit = async () => {
    setup();
    await typeInTitle();
    await user.tab();
  };

  const publish = async () => {
    const [publishButton] = screen.getAllByRole('button', PUBLISH_NAME);
    await user.click(publishButton!);
  };

  const findDialog = (name = savedByTitle()) =>
    screen.findByRole('alertdialog', { name });

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: MOCK_OPENED_AT });
    user = userEvent.setup();
    saveDraft = mockSaveContentDraft();
    saveDraft.mockResolvedValueOnce(changedElsewhere());
    publishContent = mockPublishContent();
    publishContent.mockResolvedValueOnce(changedElsewhere());
    loadDraft = mockLoadContentDraft(
      mockContentEditorDocument({
        document: THEIR_DOCUMENT,
        revision: MOCK_NEXT_CONTENT_REVISION,
      }),
      { [MOCK_CANDIDATE.id]: MOCK_CANDIDATE },
    );
    createContent = mockCreateContentDocument();
    vi.mocked(usePathname).mockReturnValue(EDITOR_PATH);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('after a save someone else beat', () => {
    let dialog: HTMLElement;
    let keepMine: HTMLElement;

    beforeEach(async () => {
      await typeARefusedEdit();
      dialog = await findDialog();
      keepMine = within(dialog).getByRole('button', {
        name: COPY.keepMine,
      });
    });

    it('names who saved first and when, and takes focus', async () => {
      expect(dialog).toHaveTextContent(COPY.description);
      await waitFor(() => expect(keepMine).toHaveFocus());
    });

    it('keeps the dialog and the edits on Escape', async () => {
      await user.keyboard('{Escape}');

      expect(dialog).toBeVisible();
      expect(loadDraft).not.toHaveBeenCalled();
      expect(createContent).not.toHaveBeenCalled();
    });

    it('keeps the edits as a new draft and opens it', async () => {
      await user.click(keepMine);

      expect(createContent).toHaveBeenCalledExactlyOnceWith(
        MOCK_LINK_TYPE_NAME,
        MOCK_EDITED_LINK_DOCUMENT,
      );
      await waitFor(() => expect(push).toHaveBeenCalledWith(COPY_PATH));
    });

    const clickLoadTheirs = async () => {
      const loadTheirs = within(dialog).getByRole('button', {
        name: COPY.loadTheirs,
      });
      await user.click(loadTheirs);
    };

    it('returns to the list when their version was moved to the trash', async () => {
      loadDraft.mockResolvedValueOnce(MOCK_DRAFT_NOT_FOUND);

      await clickLoadTheirs();

      const toast = await screen.findByText(COPY.trashed.links);
      expect(toast).toBeVisible();
      expect(push).toHaveBeenCalledExactlyOnceWith(LIST_PATH);
    });

    describe('then Load their version', () => {
      let titleInput: HTMLElement;

      beforeEach(async () => {
        await clickLoadTheirs();
        titleInput = await screen.findByDisplayValue(MOCK_THEIR_TITLE);
      });

      it('shows their content and what it points to in place of the edits', () => {
        const openDialog = screen.queryByRole('alertdialog');
        const reference = screen.getByDisplayValue(MOCK_CANDIDATE_TITLE);

        expect(titleInput).toBeInTheDocument();
        expect(reference).toBeInTheDocument();
        expect(openDialog).not.toBeInTheDocument();
      });

      it('saves later edits at their revision', async () => {
        await user.type(titleInput, MOCK_TITLE_EDIT);
        await user.tab();

        expect(saveDraft).toHaveBeenLastCalledWith({
          document: {
            ...THEIR_DOCUMENT,
            title: `${MOCK_THEIR_TITLE}${MOCK_TITLE_EDIT}`,
          },
          revision: MOCK_NEXT_CONTENT_REVISION,
        });
      });
    });
  });

  it('says someone saved it when no name is known', async () => {
    saveDraft.mockReset();
    saveDraft.mockResolvedValueOnce(
      changedElsewhere({ savedAt: MOCK_SAVED_AT }),
    );
    await typeARefusedEdit();

    const dialog = await findDialog(
      t('contentEditor.changedElsewhere.savedBySomeone', {
        thing: LINK_THING,
        time: SAVED_AGO,
      }),
    );

    expect(dialog).toBeVisible();
  });

  describe('when a publish is refused', () => {
    beforeEach(async () => {
      setup();
      await publish();
    });

    it('shows the same dialog and no publish failure', async () => {
      const dialog = await findDialog();
      const failure = screen.queryByText(PUBLISH_FAILED);

      expect(dialog).toBeVisible();
      expect(failure).not.toBeInTheDocument();
    });
  });

  describe('on site details', () => {
    beforeEach(async () => {
      setup({
        _id: MOCK_CONTENT_DOCUMENT_ID,
        _type: SITE_DETAILS_TYPE,
      });
      await publish();
    });

    it('offers only their version', async () => {
      const dialog = await findDialog(
        savedByTitle(COPY.things[CONTENT_SECTION.SITE_DETAILS]),
      );
      const actions = within(dialog).getAllByRole('button');

      expect(dialog).toHaveTextContent(COPY.descriptionWithoutCopy);
      expect(actions).toHaveLength(1);
    });
  });

  it('publishes nothing when an unsaved edit was refused first', async () => {
    setup();
    await typeInTitle();

    await publish();

    const dialog = await findDialog();
    const failure = screen.queryByText(PUBLISH_FAILED);
    expect(dialog).toBeVisible();
    expect(publishContent).not.toHaveBeenCalled();
    expect(failure).not.toBeInTheDocument();
  });
});

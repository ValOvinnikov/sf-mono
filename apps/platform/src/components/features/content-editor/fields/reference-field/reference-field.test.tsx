import { ContentField } from '@platform/components/features/content-editor/content-document-form/content-field/content-field';
import { SANITY_BUILT_IN_TYPE } from '@platform/constants/content-editor';
import messages from '@platform/i18n/messages/en.json';
import { listReferenceCandidatesAction } from '@platform/server/content/list-reference-candidates-action';
import { mockLinkDocument } from '@platform/testing/content-editor/fixtures';
import {
  mockContentReferences,
  mockReferenceCandidate,
} from '@platform/testing/content-editor/reference-fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen, waitFor } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { ReferenceField } from './reference-field';

vi.mock('@platform/server/content/list-reference-candidates-action');

const PAGE_FIELD = ['internalReference'];
const { reference: copy } = messages.contentDocumentForm;
const { link: linkCopy, page_landing: landingCopy } = messages.contentModel;
const FIELD_LABEL = linkCopy.fields.internalReference.label;
const FIELD_NAME = { name: FIELD_LABEL };
const MOCK_CHOSEN = mockReferenceCandidate();
const MOCK_OTHER = mockReferenceCandidate();
const OTHER_OPTION_NAME = { name: new RegExp(MOCK_OTHER.title!) };
const MOCK_NO_MATCH_SEARCH = 'zzzz';
const { ARROW_DOWN, ENTER, ESCAPE } = USER_EVENT_KEY;
const referenceCopy = makeEnTranslator('contentDocumentForm.reference');

let user: UserEvent;

const renderPageField = (chosenId?: string) =>
  renderInContentDocumentForm(<ContentField path={PAGE_FIELD} />, {
    document: mockLinkDocument(
      chosenId
        ? {
            internalReference: {
              _type: SANITY_BUILT_IN_TYPE.REFERENCE,
              _ref: chosenId,
            },
          }
        : {},
    ),
    references: mockContentReferences({ [MOCK_CHOSEN.id]: MOCK_CHOSEN }),
  });

const openList = async () => {
  const combobox = screen.getByRole('combobox', FIELD_NAME);

  await user.click(combobox);
  await screen.findByRole('option', OTHER_OPTION_NAME);
};

beforeEach(() => {
  user = userEvent.setup();
  vi.mocked(listReferenceCandidatesAction).mockResolvedValue({
    isLoaded: true,
    candidates: [MOCK_CHOSEN, MOCK_OTHER],
  });
});

describe(`<${ReferenceField.name}/>`, () => {
  describe('with a document chosen', () => {
    beforeEach(() => {
      renderPageField(MOCK_CHOSEN.id);
    });

    it('shows the chosen document’s title and kind before the list opens', () => {
      const combobox = screen.getByRole('combobox', FIELD_NAME);
      const kind = screen.getByText(landingCopy.title);

      expect(combobox).toHaveValue(MOCK_CHOSEN.title);
      expect(kind).toBeInTheDocument();
      expect(listReferenceCandidatesAction).not.toHaveBeenCalled();
    });

    it('empties an optional field with Clear', async () => {
      const clear = screen.getByRole('button', { name: copy.clear });
      const combobox = screen.getByRole('combobox', FIELD_NAME);

      await user.click(clear);

      expect(combobox).toHaveValue('');
    });
  });

  describe('with nothing chosen', () => {
    beforeEach(() => {
      renderPageField();
    });

    it('shows the chosen option’s title once picked', async () => {
      await openList();
      const option = screen.getByRole('option', OTHER_OPTION_NAME);
      await user.click(option);
      const combobox = screen.getByRole('combobox', FIELD_NAME);

      expect(combobox).toHaveValue(MOCK_OTHER.title);
    });

    it('says so when a search matches nothing', async () => {
      const message = referenceCopy('noMatch', {
        typeInSentence: FIELD_LABEL.toLowerCase(),
        search: MOCK_NO_MATCH_SEARCH,
      });

      await openList();
      await user.keyboard(MOCK_NO_MATCH_SEARCH);
      const notice = await screen.findByText(message);
      const option = screen.queryByRole('option');

      expect(notice).toBeInTheDocument();
      expect(option).not.toBeInTheDocument();
    });

    it('chooses and closes by keyboard alone', async () => {
      await user.tab();
      await user.keyboard(ARROW_DOWN);
      await screen.findByRole('option', OTHER_OPTION_NAME);
      await user.keyboard(`${MOCK_OTHER.title}${ARROW_DOWN}${ENTER}`);
      const combobox = screen.getByRole('combobox', FIELD_NAME);

      expect(combobox).toHaveValue(MOCK_OTHER.title);

      await user.keyboard(ARROW_DOWN);
      await screen.findByRole('listbox');
      await user.keyboard(ESCAPE);

      await waitFor(() => {
        const listbox = screen.queryByRole('listbox');

        expect(listbox).not.toBeInTheDocument();
      });
    });
  });

  it('loads the options when the list first opens, with a spinner meanwhile', async () => {
    const { promise, resolve } = Promise.withResolvers<{ isLoaded: false }>();
    vi.mocked(listReferenceCandidatesAction).mockReturnValueOnce(promise);
    renderPageField();
    const combobox = screen.getByRole('combobox', FIELD_NAME);

    await user.click(combobox);
    const spinner = await screen.findByRole('status', { name: copy.loading });

    expect(spinner).toBeInTheDocument();
    expect(listReferenceCandidatesAction).toHaveBeenCalledTimes(1);

    resolve({ isLoaded: false });
    await waitFor(() => {
      expect(spinner).not.toBeInTheDocument();
    });
  });

  it('offers a document created since the list last opened, without a reload', async () => {
    const created = mockReferenceCandidate();
    renderPageField();
    await openList();
    await user.keyboard(ESCAPE);
    vi.mocked(listReferenceCandidatesAction).mockResolvedValueOnce({
      isLoaded: true,
      candidates: [MOCK_CHOSEN, MOCK_OTHER, created],
    });

    await openList();
    const option = await screen.findByRole('option', {
      name: new RegExp(created.title!),
    });

    expect(option).toBeInTheDocument();
  });

  it('keeps text typed before the options load and filters them once they arrive', async () => {
    const { promise, resolve } = Promise.withResolvers<{
      isLoaded: true;
      candidates: (typeof MOCK_CHOSEN)[];
    }>();
    vi.mocked(listReferenceCandidatesAction).mockReturnValueOnce(promise);
    renderPageField();
    const combobox = screen.getByRole('combobox', FIELD_NAME);

    await user.tab();
    await user.keyboard(MOCK_OTHER.title!);
    resolve({ isLoaded: true, candidates: [MOCK_CHOSEN, MOCK_OTHER] });
    const option = await screen.findByRole('option', OTHER_OPTION_NAME);
    const hidden = screen.queryByRole('option', {
      name: new RegExp(MOCK_CHOSEN.title!),
    });

    expect(combobox).toHaveValue(MOCK_OTHER.title);
    expect(option).toBeInTheDocument();
    expect(hidden).not.toBeInTheDocument();
  });

  it('says when the options could not be loaded', async () => {
    vi.mocked(listReferenceCandidatesAction).mockResolvedValueOnce({
      isLoaded: false,
    });
    renderPageField();
    const combobox = screen.getByRole('combobox', FIELD_NAME);

    await user.click(combobox);
    const notice = await screen.findByText(copy.loadFailed);

    expect(notice).toBeInTheDocument();
  });

  it('says when the chosen document was deleted', () => {
    renderPageField(MOCK_OTHER.id);
    const message = referenceCopy('deleted', { type: FIELD_LABEL });
    const note = screen.getByText(message);

    expect(note).toBeInTheDocument();
  });
});

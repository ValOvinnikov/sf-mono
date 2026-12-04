import messages from '@platform/i18n/messages/en.json';
import { listReferenceCandidatesAction } from '@platform/server/content/list-reference-candidates-action';
import {
  mockContentReferences,
  mockReferenceCandidate,
} from '@platform/testing/content-editor/reference-fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { ReferenceListField } from './reference-list-field';

vi.mock('@platform/server/content/list-reference-candidates-action');

const listFaker = createMockFaker(8423);

const MOCK_LABEL = listFaker.lorem.word();
const MOCK_CHOSEN = mockReferenceCandidate({ type: 'blog_tag' });
const MOCK_OTHER = mockReferenceCandidate({ type: 'blog_tag' });
const MOCK_CHOSEN_KEY = listFaker.string.alphanumeric(12);
const MOCK_DELETED_ID = listFaker.string.uuid();
const MOCK_DELETED_KEY = listFaker.string.alphanumeric(12);
const TAG_TITLE = messages.contentModel.blog_tag.title;
const referenceCopy = makeEnTranslator('contentDocumentForm.reference');
const ADD_PLACEHOLDER = messages.contentDocumentForm.reference.addOne.blog_tag;
const removeName = (title: string) => ({
  name: referenceCopy('remove', { title }),
});

const onAdd = vi.fn();
const onRemove = vi.fn();
let user: UserEvent;

beforeEach(() => {
  user = userEvent.setup();
  vi.mocked(listReferenceCandidatesAction).mockResolvedValue({
    isLoaded: true,
    candidates: [MOCK_CHOSEN, MOCK_OTHER],
  });
  renderInContentDocumentForm(
    <ReferenceListField
      source={{ types: [MOCK_CHOSEN.type], filter: undefined }}
      chosen={[
        { key: MOCK_CHOSEN_KEY, id: MOCK_CHOSEN.id },
        { key: MOCK_DELETED_KEY, id: MOCK_DELETED_ID },
      ]}
      onAdd={onAdd}
      onRemove={onRemove}
      copy={{
        label: MOCK_LABEL,
        hint: undefined,
        error: undefined,
        warning: undefined,
        optionName: String,
      }}
      access={{
        isReadOnly: false,
        lockReason: undefined,
        describedBy: undefined,
      }}
    />,
    { references: mockContentReferences({ [MOCK_CHOSEN.id]: MOCK_CHOSEN }) },
  );
});

describe(`<${ReferenceListField.name}/>`, () => {
  it('shows each chosen document as a chip', () => {
    const chips = screen
      .getAllByRole('listitem')
      .map(({ textContent }) => textContent);

    expect(chips).toEqual([
      MOCK_CHOSEN.title,
      referenceCopy('deleted', { type: TAG_TITLE }),
    ]);
  });

  it('removes a chosen document with its button', async () => {
    const remove = screen.getByRole('button', removeName(MOCK_CHOSEN.title!));

    await user.click(remove);

    expect(onRemove).toHaveBeenCalledWith(MOCK_CHOSEN_KEY);
  });

  it('names a deleted document’s remove button without its note', async () => {
    const remove = screen.getByRole('button', {
      name: referenceCopy('removeDeleted'),
    });

    await user.click(remove);

    expect(onRemove).toHaveBeenCalledWith(MOCK_DELETED_KEY);
  });

  it('adds a document without offering one already chosen', async () => {
    const combobox = screen.getByPlaceholderText(ADD_PLACEHOLDER);

    await user.click(combobox);
    const option = await screen.findByRole('option', {
      name: new RegExp(MOCK_OTHER.title!),
    });
    const offered = screen.getAllByRole('option');

    expect(offered).toEqual([option]);

    await user.click(option);

    expect(onAdd).toHaveBeenCalledWith(MOCK_OTHER);
  });
});

import { AUTHOR_LINK_FIELD_ERROR } from '@platform/constants/author-link';
import { KEY } from '@platform/constants/keyboard';
import {
  MOCK_ACCOUNT_NAME,
  MOCK_AUTHOR_PERSON_ID,
  MOCK_PERSON_ROLE,
  mockAuthorPrompt,
} from '@platform/testing/content-editor/author-fixtures';
import { MOCK_PERSON_NAME } from '@platform/testing/content-editor/fixtures';
import { customRender, screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import { CONTENT_RULE } from '@shinefold/config/constants';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { AuthorLinkDialog } from './author-link-dialog';

const t = makeEnTranslator('contentList.authorLink');
const tModel = makeEnTranslator('contentModel');
const TITLE = t('title');
const ADD_ME = t('addMe');
const YOUR_NAME = t('nameLabel');
const CONTINUE = t('continue');
const NOT_NOW = t('notNow');
const MOCK_NAME_LIMIT = MOCK_PERSON_NAME.length;
const MOCK_TYPED_NAME = MOCK_ACCOUNT_NAME.toUpperCase();

const onContinueMock = vi.fn();
const onSkipMock = vi.fn();
const onNameChangeMock = vi.fn();

const setup = customRender(AuthorLinkDialog, {
  isOpen: true,
  isPending: false,
  prompt: mockAuthorPrompt(),
  nameError: undefined,
  onContinue: onContinueMock,
  onNameChange: onNameChangeMock,
  onSkip: onSkipMock,
});

describe(`<${AuthorLinkDialog.name}/>`, () => {
  let user: UserEvent;

  beforeEach(() => {
    user = userEvent.setup();
    onContinueMock.mockReset();
    onSkipMock.mockReset();
    onNameChangeMock.mockReset();
  });

  describe('asking a site with people', () => {
    beforeEach(() => {
      setup();
    });

    it('is named by its heading and described by what the choice does', () => {
      const dialog = screen.getByRole('dialog', { name: TITLE });

      expect(dialog).toHaveAccessibleDescription(t('description'));
    });

    it('offers the site’s people and Add me as one radio group', () => {
      const group = screen.getByRole('radiogroup', { name: TITLE });
      const person = screen.getByRole('radio', { name: MOCK_PERSON_NAME });
      const addMe = screen.getByRole('radio', { name: ADD_ME });

      expect(group).toContainElement(person);
      expect(group).toContainElement(addMe);
      expect(person).toHaveAccessibleDescription(MOCK_PERSON_ROLE);
    });

    it('moves focus to the first option', async () => {
      const person = screen.getByRole('radio', { name: MOCK_PERSON_NAME });

      await vi.waitFor(() => expect(person).toHaveFocus());
    });

    it('continues with the chosen person', async () => {
      const continueButton = screen.getByRole('button', { name: CONTINUE });

      await user.click(continueButton);

      expect(onContinueMock).toHaveBeenCalledExactlyOnceWith({
        personId: MOCK_AUTHOR_PERSON_ID,
      });
    });

    describe('adding themselves', () => {
      let name: HTMLElement;

      beforeEach(() => {
        name = screen.getByRole('textbox', { name: YOUR_NAME });
      });

      it('prefills the name with the account’s name', () => {
        expect(name).toHaveValue(MOCK_ACCOUNT_NAME);
      });

      it('continues with the typed name, choosing Add me as', async () => {
        const addMe = screen.getByRole('radio', { name: ADD_ME });
        const continueButton = screen.getByRole('button', { name: CONTINUE });

        await user.clear(name);
        await user.type(name, MOCK_TYPED_NAME);
        await user.click(continueButton);

        expect(addMe).toBeChecked();
        expect(onNameChangeMock).toHaveBeenCalled();
        expect(onContinueMock).toHaveBeenCalledExactlyOnceWith({
          name: MOCK_TYPED_NAME,
        });
      });
    });

    it.each([
      [
        NOT_NOW,
        async () => {
          const notNow = screen.getByRole('button', { name: NOT_NOW });
          await user.click(notNow);
        },
      ],
      [KEY.ESCAPE, () => user.keyboard(USER_EVENT_KEY.ESCAPE)],
    ])('skips the question on %s', async (_, dismiss) => {
      await dismiss();

      expect(onSkipMock).toHaveBeenCalledExactlyOnceWith();
      expect(onContinueMock).not.toHaveBeenCalled();
    });
  });

  it('starts on Add me as when the site has no people', () => {
    setup({ prompt: mockAuthorPrompt({ people: [], accountName: undefined }) });
    const addMe = screen.getByRole('radio', { name: ADD_ME });
    const name = screen.getByRole('textbox', { name: YOUR_NAME });

    expect(addMe).toBeChecked();
    expect(name).toHaveValue('');
  });

  it('shows why the name was refused', () => {
    setup({
      nameError: { reason: AUTHOR_LINK_FIELD_ERROR.NAME_REQUIRED },
    });
    const error = screen.getByText(t('fieldError.NAME_REQUIRED'));

    expect(error).toBeVisible();
  });

  it('shows the content model’s message for a name it refuses', () => {
    setup({
      nameError: {
        reason: CONTENT_RULE.MAX,
        values: { limit: MOCK_NAME_LIMIT },
      },
    });
    const error = screen.getByText(
      tModel('person.fields.name.problems.MAX', { limit: MOCK_NAME_LIMIT }),
    );

    expect(error).toBeVisible();
  });
});

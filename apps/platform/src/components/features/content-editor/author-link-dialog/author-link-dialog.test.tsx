import { AUTHOR_LINK_FIELD_ERROR } from '@platform/constants/author-link';
import { KEY } from '@platform/constants/keyboard';
import {
  MOCK_ACCOUNT_NAME,
  MOCK_AUTHOR_PERSON_ID,
  MOCK_PERSON_NAME,
  MOCK_PERSON_ROLE,
} from '@platform/testing/content-editor/fixtures';
import { customRender, screen } from '@platform/testing/custom-render';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { AuthorLinkDialog } from './author-link-dialog';

const TITLE = 'Who are you on this site?';
const DESCRIPTION =
  'Posts you start are credited to this person. You can change the author on any post.';
const ADD_ME = 'Add me as';
const YOUR_NAME = 'Your name';
const CONTINUE = 'Continue';
const NOT_NOW = 'Not now';
const MOCK_TYPED_NAME = MOCK_ACCOUNT_NAME.toUpperCase();

const onContinueMock = vi.fn();
const onSkipMock = vi.fn();
const onNameChangeMock = vi.fn();

const setup = customRender(AuthorLinkDialog, {
  isOpen: true,
  isPending: false,
  prompt: {
    people: [
      {
        id: MOCK_AUTHOR_PERSON_ID,
        name: MOCK_PERSON_NAME,
        role: MOCK_PERSON_ROLE,
      },
    ],
    accountName: MOCK_ACCOUNT_NAME,
  },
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

      expect(dialog).toHaveAccessibleDescription(DESCRIPTION);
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
    setup({ prompt: { people: [], accountName: undefined } });
    const addMe = screen.getByRole('radio', { name: ADD_ME });
    const name = screen.getByRole('textbox', { name: YOUR_NAME });

    expect(addMe).toBeChecked();
    expect(name).toHaveValue('');
  });

  it('shows why the name was refused', () => {
    setup({ nameError: AUTHOR_LINK_FIELD_ERROR.NAME_REQUIRED });
    const error = screen.getByText('Enter the name to show on your posts.');

    expect(error).toBeVisible();
  });
});

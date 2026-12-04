import { ContentField } from '@platform/components/features/content-editor/content-document-form/content-field/content-field';
import { LIVE_REGION_TEST_ID } from '@platform/constants/live-region';
import messages from '@platform/i18n/messages/en.json';
import {
  MOCK_SOCIAL_LINKS_PATH,
  mockPersonDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  buttonNamed,
  listRowTitles,
} from '@platform/testing/content-editor/list-rows';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { mockSocialProfile } from '@platform/testing/content-editor/social-profile-fixtures';
import { screen, within } from '@platform/testing/custom-render';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import {
  LOCALE_ISO_CODES,
  SOCIAL_PLATFORMS,
} from '@shinefold/config/constants';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { createTranslator } from 'next-intl';
import { omit } from 'remeda';

import { SortableListField } from './sortable-list-field';

const t = createTranslator({ locale: LOCALE_ISO_CODES.EN, messages });
const listCopy = messages.sortableListField;
const { socialProfile } = messages.contentModel;
const { options: PLATFORM_NAMES } = socialProfile.fields.platform;
const MOCK_FIRST = PLATFORM_NAMES[SOCIAL_PLATFORMS.GITHUB];
const MOCK_SECOND = PLATFORM_NAMES[SOCIAL_PLATFORMS.BLUESKY];
const MOCK_FIRST_PICKED_UP = { title: MOCK_FIRST, position: 1, total: 2 };
const MOCK_FIRST_SECOND = { title: MOCK_FIRST, position: 2, total: 2 };

let user: UserEvent;

const renderList = (
  socialLinks = [
    mockSocialProfile({ platform: SOCIAL_PLATFORMS.GITHUB }),
    mockSocialProfile({ platform: SOCIAL_PLATFORMS.BLUESKY }),
  ],
) =>
  renderInContentDocumentForm(<ContentField path={MOCK_SOCIAL_LINKS_PATH} />, {
    document: mockPersonDocument({ socialLinks }),
  });

const MOVE_DOWN_KEY = 'sortableRows.moveDown';
const REORDER_KEY = 'sortableRows.reorder';
const MOVE_UP_KEY = 'sortableRows.moveUp';

beforeEach(() => {
  user = userEvent.setup();
});

describe(`<${SortableListField.name}/>`, () => {
  describe('with two members', () => {
    beforeEach(() => {
      renderList();
    });

    it('shows each member as a row titled from its fields', () => {
      expect(listRowTitles()).toEqual([MOCK_FIRST, MOCK_SECOND]);
    });

    it('opens a member in place and folds it again', async () => {
      const firstEdit = buttonNamed(
        t('sortableListField.editItem', { title: MOCK_FIRST }),
      );

      await user.click(firstEdit);
      const form = screen.getByRole('group', { name: MOCK_FIRST });
      const platform = within(form).getByRole('radio', { name: MOCK_FIRST });

      expect(platform).toBeChecked();

      const [close] = screen.getAllByRole('button', {
        name: t('sortableListField.closeItem', { title: MOCK_FIRST }),
      });
      await user.click(close!);
      const closedForm = screen.queryByRole('group', { name: MOCK_FIRST });

      expect(closedForm).not.toBeInTheDocument();
    });

    it('appends a new member open, and removes it', async () => {
      const add = buttonNamed(
        t('sortableListField.add', { item: socialProfile.title }),
      );

      await user.click(add);
      const form = screen.getByRole('group', { name: socialProfile.title });

      expect(listRowTitles()).toEqual([
        MOCK_FIRST,
        MOCK_SECOND,
        socialProfile.title,
      ]);
      expect(form).toBeInTheDocument();

      await user.click(buttonNamed(listCopy.remove));

      expect(listRowTitles()).toEqual([MOCK_FIRST, MOCK_SECOND]);
    });

    describe('when the first row is picked up with the keyboard', () => {
      let status: HTMLElement;

      beforeEach(async () => {
        status = screen.getByTestId(LIVE_REGION_TEST_ID);
        buttonNamed(t(REORDER_KEY, { title: MOCK_FIRST })).focus();
        await user.keyboard(USER_EVENT_KEY.ENTER);
      });

      it('announces the pick-up', () => {
        expect(status).toHaveTextContent(
          t('sortableRows.pickedUp', MOCK_FIRST_PICKED_UP),
        );
      });

      it('announces each move and the drop, keeping the new order', async () => {
        await user.keyboard(USER_EVENT_KEY.ARROW_DOWN);

        expect(status).toHaveTextContent(
          t('sortableRows.moved', MOCK_FIRST_SECOND),
        );

        await user.keyboard(USER_EVENT_KEY.ENTER);

        expect(status).toHaveTextContent(
          t('sortableRows.dropped', MOCK_FIRST_SECOND),
        );
        expect(listRowTitles()).toEqual([MOCK_SECOND, MOCK_FIRST]);
      });

      it('puts the row back on Escape', async () => {
        await user.keyboard(
          `${USER_EVENT_KEY.ARROW_DOWN}${USER_EVENT_KEY.ESCAPE}`,
        );

        expect(listRowTitles()).toEqual([MOCK_FIRST, MOCK_SECOND]);
        expect(status).toHaveTextContent(messages.sortableRows.cancelled);
        expect(
          buttonNamed(t(REORDER_KEY, { title: MOCK_FIRST })),
        ).toHaveFocus();
      });
    });

    it('locks Move up on the first row and Move down on the last', () => {
      const firstUp = buttonNamed(t(MOVE_UP_KEY, { title: MOCK_FIRST }));
      const lastDown = buttonNamed(t(MOVE_DOWN_KEY, { title: MOCK_SECOND }));

      expect(firstUp).toBeDisabled();
      expect(lastDown).toBeDisabled();
    });

    it('moves a row down with Move down', async () => {
      const firstDown = buttonNamed(t(MOVE_DOWN_KEY, { title: MOCK_FIRST }));

      await user.click(firstDown);

      expect(listRowTitles()).toEqual([MOCK_SECOND, MOCK_FIRST]);
      expect(buttonNamed(t(MOVE_UP_KEY, { title: MOCK_FIRST }))).toHaveFocus();
    });

    it('keeps focus on the moved row when Move up reaches the top', async () => {
      await user.click(buttonNamed(t(MOVE_UP_KEY, { title: MOCK_SECOND })));

      expect(listRowTitles()).toEqual([MOCK_SECOND, MOCK_FIRST]);
      expect(
        buttonNamed(t(MOVE_DOWN_KEY, { title: MOCK_SECOND })),
      ).toHaveFocus();
    });
  });

  it('moves the right row past a stored item it cannot show', async () => {
    renderList([
      omit(mockSocialProfile(), ['_key']),
      mockSocialProfile({ platform: SOCIAL_PLATFORMS.GITHUB }),
      mockSocialProfile({ platform: SOCIAL_PLATFORMS.BLUESKY }),
    ]);

    await user.click(buttonNamed(t(MOVE_DOWN_KEY, { title: MOCK_FIRST })));

    expect(listRowTitles()).toEqual([MOCK_SECOND, MOCK_FIRST]);
  });

  it('marks a member with a problem, and Fix opens it with the problem shown', async () => {
    renderList([mockSocialProfile({ platform: undefined })]);
    const { REQUIRED } = messages.contentModel.rules;
    const rowProblem = screen.getByText(REQUIRED);

    expect(rowProblem).toBeInTheDocument();

    await user.click(
      buttonNamed(
        t('sortableListField.fixItem', { title: socialProfile.title }),
      ),
    );
    const form = screen.getByRole('group', { name: socialProfile.title });
    const fieldProblem = within(form).getByText(REQUIRED);

    expect(fieldProblem).toBeInTheDocument();
  });
});

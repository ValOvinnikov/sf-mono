import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { linkAuthorAction } from '@platform/server/content/link-author-action';
import {
  MOCK_ACCOUNT_NAME,
  MOCK_AUTHOR_PERSON_ID,
} from '@platform/testing/content-editor/author-fixtures';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_PERSON_NAME,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CONTENT_NOT_FOUND_RESULT,
  mockContentListEntry,
  mockContentListQuery,
  mockContentListTarget,
  mockContentTrashLink,
} from '@platform/testing/content-editor/list-fixtures';
import { mockContentListPage } from '@platform/testing/content-editor/list-page-fixtures';
import { customRender, screen, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { mockLocaleRouter } from '@platform/testing/mock-locale-router';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';
import { PERSON_TYPE } from '@shinefold/config/constants';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import type { Mock } from 'vitest';

import { ContentListView } from './content-list-view';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/link-author-action');

const t = makeEnTranslator('contentList');
const YOU = t('personLink.you');
const IS_ME = t('personLink.isMe');
const NOT_ME = t('personLink.notMe');
const DELETE = makeEnTranslator('contentEditor.trash')('deleteButton');

const setup = customRender(ContentListView, {
  target: mockContentListTarget({ section: CONTENT_SECTION.PEOPLE }),
  query: mockContentListQuery(),
  list: mockContentListPage({
    rows: [
      mockContentListEntry({
        id: MOCK_AUTHOR_PERSON_ID,
        type: PERSON_TYPE,
        title: MOCK_PERSON_NAME,
      }),
      mockContentListEntry({
        id: MOCK_CONTENT_DOCUMENT_ID,
        type: PERSON_TYPE,
        title: MOCK_ACCOUNT_NAME,
      }),
    ],
  }),
  trash: mockContentTrashLink(),
  personLink: { linkedPersonId: MOCK_AUTHOR_PERSON_ID },
});

const rowOf = (name: string) =>
  screen.getByRole('row', { name: new RegExp(name) });

const openRowMenu = async (user: UserEvent, title: string) => {
  const rowActions = screen.getByRole('button', {
    name: t('rowActionsLabel', { title }),
  });
  await user.click(rowActions);
};

const chooseFromRow = async (user: UserEvent, title: string, item: string) => {
  await openRowMenu(user, title);
  const menuItem = await screen.findByRole('menuitem', { name: item });
  await user.click(menuItem);
};

describe(`<${ContentListView.name}/> for people`, () => {
  let user: UserEvent;
  let refresh: Mock;

  beforeEach(() => {
    user = userEvent.setup();
    ({ refresh } = mockLocaleRouter());
    vi.mocked(linkAuthorAction).mockResolvedValue({
      outcome: ACTION_OUTCOME.SUCCESS,
    });
  });

  describe('for a member', () => {
    beforeEach(() => {
      setup();
    });

    it('marks only the linked person as you', () => {
      const linkedBadge = within(rowOf(MOCK_PERSON_NAME)).getByText(YOU);
      const otherBadge = within(rowOf(MOCK_ACCOUNT_NAME)).queryByText(YOU);

      expect(linkedBadge).toBeInTheDocument();
      expect(otherBadge).not.toBeInTheDocument();
    });

    describe("in another person's menu", () => {
      beforeEach(async () => {
        await openRowMenu(user, MOCK_ACCOUNT_NAME);
      });

      it('lists Duplicate, then This is me, then Delete', async () => {
        const menu = await screen.findByRole('menu');
        const items = within(menu)
          .getAllByRole('menuitem')
          .map(({ textContent }) => textContent);

        expect(items).toEqual([t('duplicateAction'), IS_ME, DELETE]);
      });

      it('offers This is me, not This is not me', async () => {
        const isMe = await screen.findByRole('menuitem', { name: IS_ME });
        const notMe = screen.queryByRole('menuitem', { name: NOT_ME });

        expect(isMe).toBeInTheDocument();
        expect(notMe).not.toBeInTheDocument();
      });
    });

    it('offers This is not me, not This is me, on the linked person', async () => {
      await openRowMenu(user, MOCK_PERSON_NAME);
      const notMe = await screen.findByRole('menuitem', { name: NOT_ME });
      const isMe = screen.queryByRole('menuitem', { name: IS_ME });

      expect(notMe).toBeInTheDocument();
      expect(isMe).not.toBeInTheDocument();
    });

    it('links the member to another person and says who new posts credit', async () => {
      await chooseFromRow(user, MOCK_ACCOUNT_NAME, IS_ME);
      const toast = await screen.findByText(
        t('personLink.linked', { name: MOCK_ACCOUNT_NAME }),
      );

      expect(linkAuthorAction).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT_ID, {
        personId: MOCK_CONTENT_DOCUMENT_ID,
      });
      expect(toast).toBeVisible();
      expect(refresh).toHaveBeenCalledOnce();
    });

    it('clears the link from the linked person and says new posts will ask', async () => {
      await chooseFromRow(user, MOCK_PERSON_NAME, NOT_ME);
      const toast = await screen.findByText(t('personLink.unlinked'));

      expect(linkAuthorAction).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT_ID, {
        personId: null,
      });
      expect(toast).toBeVisible();
      expect(refresh).toHaveBeenCalledOnce();
    });

    it('says so when the person is gone', async () => {
      vi.mocked(linkAuthorAction).mockResolvedValueOnce(
        MOCK_CONTENT_NOT_FOUND_RESULT,
      );

      await chooseFromRow(user, MOCK_ACCOUNT_NAME, IS_ME);
      const toast = await screen.findByText(t('refusal.NOT_FOUND'));

      expect(toast).toBeVisible();
      expect(refresh).not.toHaveBeenCalled();
    });

    it('says so when the change fails', async () => {
      vi.mocked(linkAuthorAction).mockResolvedValueOnce({
        outcome: ACTION_OUTCOME.SERVER_ERROR,
      });

      await chooseFromRow(user, MOCK_ACCOUNT_NAME, IS_ME);
      const toast = await screen.findByText(t('personLink.changeFailed'));

      expect(toast).toBeVisible();
    });
  });

  it('shows an operator neither the mark nor the choice', async () => {
    setup({ personLink: undefined });
    const badge = screen.queryByText(YOU);

    await openRowMenu(user, MOCK_ACCOUNT_NAME);
    const isMe = screen.queryByRole('menuitem', { name: IS_ME });

    expect(badge).not.toBeInTheDocument();
    expect(isMe).not.toBeInTheDocument();
  });
});

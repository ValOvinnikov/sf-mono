import { InPlaceDocumentsContext } from '@platform/components/features/content-editor/fields/in-place-document';
import { CONTENT_DOCUMENT_REFUSAL } from '@platform/constants/content-list';
import type { TNewContentDocumentResult } from '@platform/server/content/content-document-action-input';
import { mockDocumentCreated } from '@platform/testing/content-editor/action-fixtures';
import { mockLinkDocument } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_MENU_LINK_ID,
  MOCK_SUB_LINK_ID,
  mockNavigationDocument,
} from '@platform/testing/content-editor/navigation-fixtures';
import { mockInPlaceActions } from '@platform/testing/content-editor/page-editor-fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { mockUntitledTitle } from '@platform/testing/content-editor/untitled-title';
import { screen, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { LINK_DOCUMENT_TYPE } from '@platform/utils/link-document-type/link-document-type';
import {
  HEADER_ACTION_FIELD,
  MENU_ITEMS_FIELD,
} from '@platform/utils/menu-items/menu-items';
import { ACTION_OUTCOME } from '@shinefold/config';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { MenuLinksContext } from '../../menu-links-context';
import { useMenuLinksState } from '../../use-menu-links-state';

import { MenuItemsField } from './menu-items-field';

const navigationCopy = makeEnTranslator('navigationEditor');
const listCopy = makeEnTranslator('sortableListField');
const contentListCopy = makeEnTranslator('contentList');
const MOCK_UNTITLED_LINK = mockUntitledTitle(LINK_DOCUMENT_TYPE);

let user: UserEvent;
let createLink: ReturnType<
  typeof vi.fn<() => Promise<TNewContentDocumentResult>>
>;

const MenuWithLinks = () => (
  <MenuLinksContext
    value={useMenuLinksState({ links: {}, pages: {} }, createLink)}
  >
    <MenuItemsField />
  </MenuLinksContext>
);

const renderMenu = () =>
  renderInContentDocumentForm(
    <InPlaceDocumentsContext
      value={mockInPlaceActions(
        mockLinkDocument({ _type: LINK_DOCUMENT_TYPE }),
      )}
    >
      <MenuWithLinks />
    </InPlaceDocumentsContext>,
    {
      document: mockNavigationDocument({
        [MENU_ITEMS_FIELD]: [],
        [HEADER_ACTION_FIELD]: undefined,
      }),
    },
  );

const menuRows = () =>
  within(
    screen.getByRole('list', { name: navigationCopy('menu') }),
  ).getAllByRole('listitem');

const SUB_ITEMS_NAME = navigationCopy('underItem', {
  title: MOCK_UNTITLED_LINK,
});

const subItemList = () => screen.getByRole('list', { name: SUB_ITEMS_NAME });

beforeEach(() => {
  user = userEvent.setup();
  createLink = vi.fn<() => Promise<TNewContentDocumentResult>>();
  renderMenu();
});

describe(`<${MenuItemsField.name}/>`, () => {
  it('says the menu is empty before anything is added', () => {
    const empty = screen.getByText(navigationCopy('empty'));

    expect(empty).toBeInTheDocument();
  });

  describe('once a menu item is added', () => {
    beforeEach(async () => {
      createLink
        .mockResolvedValueOnce(mockDocumentCreated(MOCK_MENU_LINK_ID))
        .mockResolvedValueOnce(mockDocumentCreated(MOCK_SUB_LINK_ID));
      const add = screen.getByRole('button', {
        name: navigationCopy('addMenuItem'),
      });
      await user.click(add);
    });

    it('shows it as a row in the menu', () => {
      expect(menuRows()).toHaveLength(1);
    });

    describe('with an item nested under it', () => {
      beforeEach(async () => {
        const addUnder = await screen.findByRole('button', {
          name: listCopy('addUnder', { title: MOCK_UNTITLED_LINK }),
        });
        await user.click(addUnder);
      });

      it('lists the nested item under it', () => {
        const nested = within(subItemList()).getAllByRole('listitem');

        expect(nested).toHaveLength(1);
      });

      it('takes the nested item away again', async () => {
        const removeNested = within(subItemList()).getByRole('button', {
          name: listCopy('remove'),
        });

        await user.click(removeNested);
        const emptied = screen.queryByRole('list', { name: SUB_ITEMS_NAME });

        expect(emptied).not.toBeInTheDocument();
      });
    });
  });

  it('says why when a menu item cannot be added', async () => {
    createLink.mockResolvedValueOnce({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DOCUMENT_REFUSAL.AT_CEILING,
    });
    const add = screen.getByRole('button', {
      name: navigationCopy('addMenuItem'),
    });

    await user.click(add);
    const refusal = await screen.findByText(
      contentListCopy('refusal.AT_CEILING'),
    );
    const menu = screen.queryByRole('list', { name: navigationCopy('menu') });

    expect(refusal).toBeInTheDocument();
    expect(menu).not.toBeInTheDocument();
  });
});

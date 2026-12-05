import { CONTENT_LIST_PAGE_SIZE } from '@platform/constants/content-list';
import { CONTENT_TRASH_ITEM_KIND } from '@platform/constants/content-trash';
import { deleteContentTrashItemForeverAction } from '@platform/server/content/delete-content-trash-item-forever-action';
import { emptyContentTrashAction } from '@platform/server/content/empty-content-trash-action';
import { restoreContentTrashItemAction } from '@platform/server/content/restore-content-trash-item-action';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_LINK_TITLE,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_TRASH_DAYS_LEFT,
  MOCK_TRASH_DELETED_BY,
  MOCK_TRASH_SERVER_ERROR,
  MOCK_TRASH_SUCCESS,
  mockContentTrashRow,
} from '@platform/testing/content-editor/trash-fixtures';
import { customRender, screen, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { MOCK_TRASHED_IMAGE_BYTES } from '@platform/testing/media/storage';
import { mockRouterRefresh } from '@platform/testing/mock-router';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { formatByteSize } from '@platform/utils/format-byte-size/format-byte-size';
import { adminRoutes } from '@platform/utils/routes/routes';
import { MOCK_CONTENT_ASSET_ID } from '@shinefold/db/testing/content-assets/fixtures';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import type { Mock } from 'vitest';

import { ContentTrashView } from './content-trash-view';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/restore-content-trash-item-action', () => ({
  restoreContentTrashItemAction: vi.fn(),
}));
vi.mock(
  '@platform/server/content/delete-content-trash-item-forever-action',
  () => ({ deleteContentTrashItemForeverAction: vi.fn() }),
);
vi.mock('@platform/server/content/empty-content-trash-action', () => ({
  emptyContentTrashAction: vi.fn(),
}));

const t = makeEnTranslator('contentTrash');
const tList = makeEnTranslator('contentList');
const RESTORE = t('restoreItem', { title: MOCK_LINK_TITLE });
const DELETE_FOREVER = t('deleteForever');
const DELETE_ITEM_FOREVER = t('deleteForeverItem', { title: MOCK_LINK_TITLE });
const EMPTY_TRASH = t('emptyTrash');
const MOCK_OWNER_ACCESS = { canManage: true, isArchived: false };
const MOCK_EDITOR_ACCESS = { canManage: false, isArchived: false };

const setup = customRender(ContentTrashView, {
  tenantId: MOCK_TENANT_ID,
  rows: [mockContentTrashRow()],
  access: MOCK_OWNER_ACCESS,
  paging: { page: 1, pageHref: adminRoutes.dashboardContentTrash },
});

describe(`<${ContentTrashView.name}/>`, () => {
  let user: UserEvent;
  let refresh: Mock;

  beforeEach(() => {
    user = userEvent.setup();
    refresh = mockRouterRefresh();
    vi.mocked(restoreContentTrashItemAction).mockResolvedValue(
      MOCK_TRASH_SUCCESS,
    );
    vi.mocked(deleteContentTrashItemForeverAction).mockResolvedValue(
      MOCK_TRASH_SUCCESS,
    );
    vi.mocked(emptyContentTrashAction).mockResolvedValue(MOCK_TRASH_SUCCESS);
  });

  describe('for the owner', () => {
    beforeEach(() => {
      setup();
    });

    it('lists each item with how long it is kept', () => {
      const title = screen.getByText(MOCK_LINK_TITLE);
      const keptFor = screen.getByText(
        t('keptFor', { days: MOCK_TRASH_DAYS_LEFT }),
      );

      expect(title).toBeInTheDocument();
      expect(keptFor).toBeInTheDocument();
    });

    it('names who deleted each item', () => {
      const deleter = screen.getByText(
        t('deletedBy', { name: MOCK_TRASH_DELETED_BY }),
      );

      expect(deleter).toBeInTheDocument();
    });

    it('counts the items in the card header', () => {
      const count = screen.getByText(t('itemCount', { count: 1 }));

      expect(count).toBeVisible();
    });

    it('words how long an item is kept on its own for the phone row', () => {
      const keptFor = screen.getByText(
        t('phoneKeptFor', { days: MOCK_TRASH_DAYS_LEFT }),
      );

      expect(keptFor).toBeInTheDocument();
    });

    it('restores an item and refreshes the list', async () => {
      const restore = screen.getByRole('button', { name: RESTORE });

      await user.click(restore);
      const toast = await screen.findByText(t('restoredToast'));

      expect(restoreContentTrashItemAction).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        CONTENT_TRASH_ITEM_KIND.DOCUMENT,
        MOCK_CONTENT_DOCUMENT_ID,
      );
      expect(toast).toBeInTheDocument();
      expect(refresh).toHaveBeenCalledOnce();
    });

    it('says when a restore fails', async () => {
      vi.mocked(restoreContentTrashItemAction).mockResolvedValueOnce(
        MOCK_TRASH_SERVER_ERROR,
      );
      const restore = screen.getByRole('button', { name: RESTORE });

      await user.click(restore);
      const failure = await screen.findByText(t('restoreFailed'));

      expect(failure).toBeInTheDocument();
      expect(refresh).not.toHaveBeenCalled();
    });

    it('deletes an item for good once confirmed', async () => {
      const trigger = screen.getByRole('button', {
        name: DELETE_ITEM_FOREVER,
      });

      await user.click(trigger);
      const dialog = await screen.findByRole('alertdialog', {
        name: t('deleteForeverTitle', { title: MOCK_LINK_TITLE }),
      });
      const confirm = within(dialog).getByRole('button', {
        name: DELETE_FOREVER,
      });
      await user.click(confirm);
      const toast = await screen.findByText(t('deletedForeverToast'));

      expect(
        deleteContentTrashItemForeverAction,
      ).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        CONTENT_TRASH_ITEM_KIND.DOCUMENT,
        MOCK_CONTENT_DOCUMENT_ID,
      );
      expect(toast).toBeInTheDocument();
    });

    it('empties the trash once confirmed', async () => {
      const trigger = screen.getByRole('button', { name: EMPTY_TRASH });

      await user.click(trigger);
      const dialog = await screen.findByRole('alertdialog', {
        name: t('emptyTitle', { count: 1 }),
      });
      const confirm = within(dialog).getByRole('button', {
        name: EMPTY_TRASH,
      });
      await user.click(confirm);
      const toast = await screen.findByText(t('emptiedToast'));

      expect(emptyContentTrashAction).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
      );
      expect(toast).toBeInTheDocument();
    });
  });

  it('restores an image by its kind', async () => {
    setup({
      rows: [
        mockContentTrashRow({
          id: MOCK_CONTENT_ASSET_ID,
          itemKind: CONTENT_TRASH_ITEM_KIND.IMAGE,
        }),
      ],
    });
    const restore = screen.getByRole('button', { name: RESTORE });

    await user.click(restore);
    await screen.findByText(t('restoredToast'));

    expect(restoreContentTrashItemAction).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      CONTENT_TRASH_ITEM_KIND.IMAGE,
      MOCK_CONTENT_ASSET_ID,
    );
  });

  it('shows each image size and the storage images in Trash use', () => {
    const image = {
      itemKind: CONTENT_TRASH_ITEM_KIND.IMAGE,
      sizeBytes: MOCK_TRASHED_IMAGE_BYTES,
    };
    setup({
      rows: [
        mockContentTrashRow({ ...image, id: MOCK_CONTENT_ASSET_ID }),
        mockContentTrashRow({ ...image, id: MOCK_CONTENT_DOCUMENT_ID }),
        mockContentTrashRow(),
      ],
    });
    const sizes = screen.getAllByText(formatByteSize(MOCK_TRASHED_IMAGE_BYTES));
    const storage = screen.getByText(
      t('imagesStorage', {
        size: formatByteSize(2 * MOCK_TRASHED_IMAGE_BYTES),
      }),
    );

    expect(sizes).toHaveLength(2);
    expect(storage).toBeInTheDocument();
  });

  it('offers an editor restore only and says who can delete for good', () => {
    setup({ access: MOCK_EDITOR_ACCESS });
    const restore = screen.getByRole('button', { name: RESTORE });
    const deleteForever = screen.queryByRole('button', {
      name: DELETE_ITEM_FOREVER,
    });
    const emptyTrash = screen.queryByRole('button', { name: EMPTY_TRASH });
    const note = screen.getByText(t('ownerOnlyNote'), { exact: false });

    expect(restore).toBeInTheDocument();
    expect(deleteForever).not.toBeInTheDocument();
    expect(emptyTrash).not.toBeInTheDocument();
    expect(note).toBeInTheDocument();
  });

  it('offers no actions on an archived site', () => {
    setup({ access: { canManage: true, isArchived: true } });
    const restore = screen.queryByRole('button', { name: RESTORE });
    const actionsColumn = screen.queryByRole('columnheader', {
      name: t('columnActions'),
    });

    expect(restore).not.toBeInTheDocument();
    expect(actionsColumn).not.toBeInTheDocument();
  });

  it('says when the trash is empty', () => {
    setup({ rows: [] });
    const empty = screen.getByText(t('empty'));
    const emptyTrash = screen.queryByRole('button', { name: EMPTY_TRASH });

    expect(empty).toBeInTheDocument();
    expect(emptyTrash).not.toBeInTheDocument();
  });

  it('pages a trash longer than one page and counts every item', () => {
    const total = CONTENT_LIST_PAGE_SIZE + 1;
    setup({
      rows: Array.from({ length: total }, (_, index) =>
        mockContentTrashRow({ id: String(index) }),
      ),
    });
    const range = screen.getByText(
      tList('showing', { from: 1, to: CONTENT_LIST_PAGE_SIZE, count: total }),
    );
    const count = screen.getByText(t('itemCount', { count: total }));
    const next = screen.getByRole('link', {
      name: makeEnTranslator('pagination')('next'),
    });

    expect(range).toBeInTheDocument();
    expect(count).toBeInTheDocument();
    expect(next).toHaveAttribute('href', adminRoutes.dashboardContentTrash(2));
  });
});

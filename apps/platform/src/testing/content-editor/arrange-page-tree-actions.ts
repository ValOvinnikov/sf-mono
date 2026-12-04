import { createSubPageAction } from '@platform/server/content/create-sub-page-action';
import { movePageAction } from '@platform/server/content/move-page-action';
import { reorderSectionPagesAction } from '@platform/server/content/reorder-section-pages-action';
import { MOCK_NEW_DOCUMENT_ID } from '@platform/testing/content-editor/list-fixtures';
import { screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import { ACTION_OUTCOME } from '@shinefold/config';
import type { UserEvent } from '@testing-library/user-event';

const MOCK_PAGE_TREE_SUCCESS = { outcome: ACTION_OUTCOME.SUCCESS };

export const arrangePageTreeActions = () => {
  vi.mocked(movePageAction).mockResolvedValue(MOCK_PAGE_TREE_SUCCESS);
  vi.mocked(reorderSectionPagesAction).mockResolvedValue(
    MOCK_PAGE_TREE_SUCCESS,
  );
  vi.mocked(createSubPageAction).mockResolvedValue({
    ...MOCK_PAGE_TREE_SUCCESS,
    id: MOCK_NEW_DOCUMENT_ID,
  });
};

const tRows = makeEnTranslator('sortableRows');

export const pickUpRow = async (user: UserEvent, title: string) => {
  screen.getByRole('button', { name: tRows('reorder', { title }) }).focus();
  await user.keyboard(USER_EVENT_KEY.ENTER);
};

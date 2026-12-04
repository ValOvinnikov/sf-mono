import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { createContentDocumentAction } from '@platform/server/content/create-content-document-action';
import { mockAuthorPrompt } from '@platform/testing/content-editor/author-fixtures';
import {
  MOCK_NEW_DOCUMENT_ID,
  MOCK_POSTS_LIST_TARGET,
  mockContentDocumentHref,
} from '@platform/testing/content-editor/list-fixtures';
import { customRender, screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { mockLocaleRouterPush } from '@platform/testing/mock-locale-router';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';
import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import { toOutcome } from '@shinefold/utils/to-outcome';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import type { Mock } from 'vitest';

import { WritePostButton } from './write-post-button';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/create-content-document-action');
vi.mock('@platform/server/content/link-author-action', () => ({
  linkAuthorAction: vi.fn(),
}));

const t = makeEnTranslator('getStartedCard');
const tList = makeEnTranslator('contentList');
const tAuthor = makeEnTranslator('contentList.authorLink');

const setup = customRender(WritePostButton, {
  target: MOCK_POSTS_LIST_TARGET,
});

describe(`<${WritePostButton.name}/>`, () => {
  let user: UserEvent;
  let push: Mock;

  beforeEach(() => {
    push = mockLocaleRouterPush();
    user = userEvent.setup();
    vi.mocked(createContentDocumentAction).mockResolvedValue({
      outcome: ACTION_OUTCOME.SUCCESS,
      id: MOCK_NEW_DOCUMENT_ID,
    });
  });

  it('creates a post and opens it in the editor', async () => {
    setup();
    const writePost = screen.getByRole('button', { name: t('writePost') });

    await user.click(writePost);

    expect(createContentDocumentAction).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      CONTENT_SECTION.POSTS,
      POST_PAGE_TYPE,
      undefined,
      undefined,
    );
    expect(push).toHaveBeenCalledExactlyOnceWith(
      mockContentDocumentHref(MOCK_NEW_DOCUMENT_ID),
    );
  });

  it('says the post could not be started when creating fails', async () => {
    vi.mocked(createContentDocumentAction).mockResolvedValue(
      toOutcome(ACTION_OUTCOME.SERVER_ERROR),
    );
    setup();
    const writePost = screen.getByRole('button', { name: t('writePost') });

    await user.click(writePost);
    const toast = await screen.findByText(tList('startPostFailed'));

    expect(toast).toBeVisible();
    expect(push).not.toHaveBeenCalled();
  });

  it('asks an owner with no linked person who they are before creating', async () => {
    setup({ authorPrompt: mockAuthorPrompt() });
    const writePost = screen.getByRole('button', { name: t('writePost') });

    await user.click(writePost);
    const dialog = await screen.findByRole('dialog', {
      name: tAuthor('title'),
    });

    expect(dialog).toBeVisible();
    expect(createContentDocumentAction).not.toHaveBeenCalled();
  });
});

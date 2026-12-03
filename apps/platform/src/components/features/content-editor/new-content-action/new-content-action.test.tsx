import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { createContentDocumentAction } from '@platform/server/content/create-content-document-action';
import { linkAuthorAction } from '@platform/server/content/link-author-action';
import {
  MOCK_AUTHOR_PERSON_ID,
  mockAuthorPrompt,
} from '@platform/testing/content-editor/author-fixtures';
import {
  MOCK_CONTENT_NOT_FOUND_RESULT,
  MOCK_NEW_DOCUMENT_ID,
  mockContentDocumentHref,
  mockContentListTarget,
} from '@platform/testing/content-editor/list-fixtures';
import { customRender, screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { mockLocaleRouter } from '@platform/testing/mock-locale-router';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';
import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import type { Mock } from 'vitest';

import { NewContentAction } from './new-content-action';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/create-content-document-action', () => ({
  createContentDocumentAction: vi.fn(async () => ({
    outcome: ACTION_OUTCOME.SUCCESS,
    id: MOCK_NEW_DOCUMENT_ID,
  })),
}));
vi.mock('@platform/server/content/link-author-action', () => ({
  linkAuthorAction: vi.fn(async () => ({ outcome: ACTION_OUTCOME.SUCCESS })),
}));

const t = makeEnTranslator('contentList');
const tAuthor = makeEnTranslator('contentList.authorLink');
const tEditor = makeEnTranslator('contentEditor');
const NEW_POST = tEditor('sections.posts.newAction');
const MOCK_NEW_HREF = mockContentDocumentHref(MOCK_NEW_DOCUMENT_ID);

const setup = customRender(NewContentAction, {
  target: mockContentListTarget({ section: CONTENT_SECTION.POSTS }),
  authorPrompt: mockAuthorPrompt(),
});

describe(`<${NewContentAction.name}/>`, () => {
  let user: UserEvent;
  let push: Mock;
  let refresh: Mock;

  beforeEach(() => {
    ({ push, refresh } = mockLocaleRouter());
    user = userEvent.setup();
  });

  it('creates the post at once when nobody needs asking', async () => {
    setup({ authorPrompt: undefined });
    const newPost = screen.getByRole('button', { name: NEW_POST });

    await user.click(newPost);
    const dialog = screen.queryByRole('dialog');

    expect(dialog).not.toBeInTheDocument();
    expect(createContentDocumentAction).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      CONTENT_SECTION.POSTS,
      POST_PAGE_TYPE,
    );
  });

  describe('asking who the member is', () => {
    beforeEach(async () => {
      setup();
      const newPost = screen.getByRole('button', { name: NEW_POST });
      await user.click(newPost);
    });

    it('asks before creating anything', async () => {
      const dialog = await screen.findByRole('dialog', {
        name: tAuthor('title'),
      });

      expect(dialog).toBeVisible();
      expect(createContentDocumentAction).not.toHaveBeenCalled();
    });

    it('links the chosen person, refreshes the list, then opens the new post', async () => {
      const continueButton = await screen.findByRole('button', {
        name: tAuthor('continue'),
      });

      await user.click(continueButton);

      expect(linkAuthorAction).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT_ID, {
        personId: MOCK_AUTHOR_PERSON_ID,
      });
      expect(refresh).toHaveBeenCalledOnce();
      expect(createContentDocumentAction).toHaveBeenCalledOnce();
      expect(push).toHaveBeenCalledExactlyOnceWith(MOCK_NEW_HREF);
    });

    it('opens the post with no link on Not now', async () => {
      const notNow = await screen.findByRole('button', {
        name: tAuthor('notNow'),
      });

      await user.click(notNow);

      expect(linkAuthorAction).not.toHaveBeenCalled();
      expect(refresh).not.toHaveBeenCalled();
      expect(createContentDocumentAction).toHaveBeenCalledOnce();
      expect(push).toHaveBeenCalledExactlyOnceWith(MOCK_NEW_HREF);
    });

    it('keeps asking, and creates nothing, when the link is refused', async () => {
      vi.mocked(linkAuthorAction).mockResolvedValueOnce(
        MOCK_CONTENT_NOT_FOUND_RESULT,
      );
      const continueButton = await screen.findByRole('button', {
        name: tAuthor('continue'),
      });

      await user.click(continueButton);
      const toast = await screen.findByText(t('refusal.NOT_FOUND'));
      const dialog = screen.getByRole('dialog', { name: tAuthor('title') });

      expect(toast).toBeVisible();
      expect(dialog).toBeVisible();
      expect(createContentDocumentAction).not.toHaveBeenCalled();
    });
  });
});

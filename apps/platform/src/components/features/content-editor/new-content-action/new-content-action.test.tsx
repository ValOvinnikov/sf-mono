import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { ContentViewerProvider } from '@platform/context/content-viewer-provider';
import { createContentDocumentAction } from '@platform/server/content/create-content-document-action';
import { createGuideAction } from '@platform/server/content/create-guide-action';
import { linkAuthorAction } from '@platform/server/content/link-author-action';
import {
  MOCK_AUTHOR_PERSON_ID,
  mockAuthorPrompt,
} from '@platform/testing/content-editor/author-fixtures';
import {
  MOCK_CONTENT_AT_CEILING_RESULT,
  MOCK_CONTENT_NOT_FOUND_RESULT,
  MOCK_NEW_DOCUMENT_ID,
  MOCK_POSTS_LIST_TARGET,
  mockContentDocumentHref,
  mockContentListTarget,
} from '@platform/testing/content-editor/list-fixtures';
import { MOCK_PAGE_TREE_PATH } from '@platform/testing/content-editor/page-tree-fixtures';
import {
  customRender,
  renderWithIntl,
  screen,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { mockLocaleRouter } from '@platform/testing/mock-locale-router';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { guideHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import { loadDocument } from '@platform/utils/load-document/load-document';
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
vi.mock('@platform/server/content/create-guide-action', () => ({
  createGuideAction: vi.fn(async () => ({
    outcome: ACTION_OUTCOME.SUCCESS,
    id: MOCK_NEW_DOCUMENT_ID,
  })),
}));
vi.mock('@platform/utils/load-document/load-document');
vi.mock('@platform/server/content/link-author-action', () => ({
  linkAuthorAction: vi.fn(async () => ({ outcome: ACTION_OUTCOME.SUCCESS })),
}));

const t = makeEnTranslator('contentList');
const tAuthor = makeEnTranslator('contentList.authorLink');
const tEditor = makeEnTranslator('contentEditor');
const tTree = makeEnTranslator('pageTree');
const NEW_POST = tEditor('sections.posts.newAction');
const MOCK_NEW_HREF = mockContentDocumentHref(MOCK_NEW_DOCUMENT_ID);

const setup = customRender(NewContentAction, {
  target: MOCK_POSTS_LIST_TARGET,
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
      { language: undefined },
    );
  });

  it('offers nothing to create on an archived site', () => {
    renderWithIntl(
      <ContentViewerProvider value={{ canManage: true, isArchived: true }}>
        <NewContentAction target={MOCK_POSTS_LIST_TARGET} />
      </ContentViewerProvider>,
    );

    const newPost = screen.queryByRole('button', { name: NEW_POST });

    expect(newPost).not.toBeInTheDocument();
  });

  it('says the site holds as many pages and posts as it can, and opens nothing', async () => {
    vi.mocked(createContentDocumentAction).mockResolvedValueOnce(
      MOCK_CONTENT_AT_CEILING_RESULT,
    );
    setup({ authorPrompt: undefined });
    const newPost = screen.getByRole('button', { name: NEW_POST });

    await user.click(newPost);
    const toast = await screen.findByText(t('refusal.AT_CEILING'));

    expect(toast).toBeVisible();
    expect(push).not.toHaveBeenCalled();
  });

  it('offers Guide after Page and opens the new guide', async () => {
    setup({
      target: mockContentListTarget({
        section: CONTENT_SECTION.PAGES,
        listPath: MOCK_PAGE_TREE_PATH,
      }),
      authorPrompt: undefined,
    });

    const newPage = screen.getByRole('button', {
      name: tEditor('sections.pages.newAction'),
    });
    await user.click(newPage);
    const kinds = await screen.findAllByRole('menuitem');
    const guide = screen.getByRole('menuitem', { name: tTree('guide') });
    await user.click(guide);
    const kindNames = kinds.map(({ textContent }) => textContent);

    expect(kindNames.slice(0, 2)).toEqual([
      t('kinds.page_landing'),
      tTree('guide'),
    ]);
    expect(createGuideAction).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      undefined,
    );
    expect(createContentDocumentAction).not.toHaveBeenCalled();
    expect(loadDocument).toHaveBeenCalledExactlyOnceWith(
      guideHref(MOCK_PAGE_TREE_PATH, MOCK_NEW_DOCUMENT_ID),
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

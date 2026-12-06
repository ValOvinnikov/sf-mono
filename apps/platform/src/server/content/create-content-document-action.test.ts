import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  CONTENT_DOCUMENT_LOG,
  CONTENT_DOCUMENT_REFUSAL,
} from '@platform/constants/content-list';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  arrangeNewDocumentSave,
  savedNewDocument,
} from '@platform/testing/content-editor/arrange-new-document-save';
import { MOCK_AUTHOR_PERSON_ID } from '@platform/testing/content-editor/author-fixtures';
import { mockHomePageDocument } from '@platform/testing/content-editor/document-in-use-fixtures';
import {
  MOCK_CONTENT_MODEL_CONTEXT,
  MOCK_LINK_TYPE_NAME,
  MOCK_POST_SLUG,
  mockLinkDocument,
  mockPostDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CONTENT_AT_CEILING_RESULT,
  MOCK_CONTENT_NOT_FOUND_RESULT,
  MOCK_CONTENT_OWNER_ONLY_RESULT,
  MOCK_CONTENT_PERMANENT_RESULT,
  MOCK_NEW_DOCUMENT_ID,
} from '@platform/testing/content-editor/list-fixtures';
import { mockReference } from '@platform/testing/content-editor/page-editor-fixtures';
import {
  MOCK_REDIRECT_TYPE_NAME,
  mockAutomaticRedirectDocument,
  mockRedirectDocument,
} from '@platform/testing/content-editor/redirect-fixtures';
import {
  mockEditorMembershipContext,
  mockMembershipContext,
  mockOperatorMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { findAuthorField } from '@platform/utils/author-field/author-field';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME, NEXT_NAVIGATION_ERROR } from '@shinefold/config';
import {
  LINK_TYPE,
  LOCALE_BCP47_TAGS,
  LOCALE_ISO_CODES,
  POST_PAGE_TYPE,
} from '@shinefold/config/constants';
import { LANGUAGE_FIELD, SLUG_FIELD } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { errorResult } from '@shinefold/utils';

import { createContentDocumentAction } from './create-content-document-action';
import { isAtContentCeiling } from './is-at-content-ceiling';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/build-content-model-context');
vi.mock('@platform/utils/logger/logger');
vi.mock('./is-at-content-ceiling');
vi.mock('./discard-orphan-page-template');
vi.mock('./kind-template');
vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: { saveContentDocumentDraft: vi.fn() },
    memberships: { getMemberAuthorPersonId: vi.fn() },
  },
}));

const TOPIC_TYPE_NAME = 'blog_topic';
const CONTEXT = mockEditorMembershipContext(mockReadyTenant());
const MOCK_AUTHOR_FIELD = findAuthorField(POST_PAGE_TYPE);
const saveDraft = vi.mocked(queries.contentDocuments.saveContentDocumentDraft);
const getAuthorPersonId = vi.mocked(
  queries.memberships.getMemberAuthorPersonId,
);

const savedAuthor = () =>
  MOCK_AUTHOR_FIELD?.name
    ? savedNewDocument()?.[MOCK_AUTHOR_FIELD.name]
    : undefined;

const create = (
  section: string = CONTENT_SECTION.LINKS,
  type = MOCK_LINK_TYPE_NAME,
  edits?: TContentDocument,
  language?: string,
) =>
  createContentDocumentAction(MOCK_TENANT_ID, section, type, {
    edits,
    language,
  });

const { EN, NL, DE } = LOCALE_ISO_CODES;

describe(createContentDocumentAction, () => {
  beforeEach(() => {
    arrangeNewDocumentSave(CONTEXT);
  });

  it('saves a draft with the type’s defaults and a new id, and returns the id', async () => {
    const result = await create();
    const [[tenantId, , revision, userId] = []] = saveDraft.mock.calls;
    const document = savedNewDocument();

    expect(tenantId).toBe(CONTEXT.tenant.id);
    expect(revision).toBeUndefined();
    expect(userId).toBe(CONTEXT.membership.userId);
    expect(document?._id).toBe(MOCK_NEW_DOCUMENT_ID);
    expect(document?._type).toBe(MOCK_LINK_TYPE_NAME);
    expect(document?.linkType).toBe(LINK_TYPE.INTERNAL);
    expect(result).toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      id: MOCK_NEW_DOCUMENT_ID,
    });
  });

  it('starts a post in the site’s default language with Send to subscribers on', async () => {
    await create(CONTENT_SECTION.POSTS, POST_PAGE_TYPE);
    const document = savedNewDocument();

    expect(document?._type).toBe(POST_PAGE_TYPE);
    expect(document?.[LANGUAGE_FIELD]).toBe(
      MOCK_CONTENT_MODEL_CONTEXT.defaultLanguage,
    );
    expect(document?.sendToSubscribers).toBe(true);
  });

  it.each([
    { language: NL, expected: NL },
    { language: DE, expected: EN },
  ])(
    'starts a post in $language as $expected on an English and Dutch site',
    async ({ language, expected }) => {
      vi.mocked(requireContentEditor).mockResolvedValue(
        mockEditorMembershipContext(
          mockReadyTenant({ additionalLocales: [NL] }),
        ),
      );

      await create(
        CONTENT_SECTION.POSTS,
        POST_PAGE_TYPE,
        undefined,
        LOCALE_BCP47_TAGS[language],
      );

      expect(savedNewDocument()?.[LANGUAGE_FIELD]).toBe(expected);
    },
  );

  it('credits a new post to the person the member is linked to', async () => {
    getAuthorPersonId.mockResolvedValueOnce(MOCK_AUTHOR_PERSON_ID);

    await create(CONTENT_SECTION.POSTS, POST_PAGE_TYPE);

    expect(getAuthorPersonId).toHaveBeenCalledExactlyOnceWith(
      CONTEXT.tenant.id,
      CONTEXT.membership.userId,
    );
    expect(savedAuthor()).toEqual(mockReference(MOCK_AUTHOR_PERSON_ID));
  });

  it('starts a post with no author for a member with no linked person', async () => {
    getAuthorPersonId.mockResolvedValueOnce(undefined);

    await create(CONTENT_SECTION.POSTS, POST_PAGE_TYPE);

    expect(savedAuthor()).toBeUndefined();
  });

  it('starts an operator’s post with no author and no lookup', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockOperatorMembershipContext(mockReadyTenant()),
    );

    await create(CONTENT_SECTION.POSTS, POST_PAGE_TYPE);

    expect(getAuthorPersonId).not.toHaveBeenCalled();
    expect(savedAuthor()).toBeUndefined();
  });

  it('looks up no author for a type without one', async () => {
    await create();

    expect(getAuthorPersonId).not.toHaveBeenCalled();
  });

  it('saves the given edits as a new draft with a new id and no address', async () => {
    const post = mockPostDocument();

    await create(CONTENT_SECTION.POSTS, POST_PAGE_TYPE, {
      ...post,
      [SLUG_FIELD]: { current: MOCK_POST_SLUG },
    });

    expect(saveDraft).toHaveBeenCalledExactlyOnceWith(
      CONTEXT.tenant.id,
      { ...post, _id: MOCK_NEW_DOCUMENT_ID },
      undefined,
      CONTEXT.membership.userId,
    );
  });

  it('never creates a redirect the site made from the given edits', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockMembershipContext(CONTEXT.tenant),
    );

    await create(
      CONTENT_SECTION.REDIRECTS,
      MOCK_REDIRECT_TYPE_NAME,
      mockAutomaticRedirectDocument(),
    );

    expect(saveDraft).toHaveBeenCalledExactlyOnceWith(
      CONTEXT.tenant.id,
      { ...mockRedirectDocument(), _id: MOCK_NEW_DOCUMENT_ID },
      undefined,
      CONTEXT.membership.userId,
    );
  });

  it.each([
    { case: 'a new redirect', edits: undefined },
    {
      case: 'a copy of a redirect kept from a changed draft',
      edits: mockRedirectDocument(),
    },
  ])('refuses an editor $case', async ({ edits }) => {
    await expect(
      create(CONTENT_SECTION.REDIRECTS, MOCK_REDIRECT_TYPE_NAME, edits),
    ).resolves.toEqual(MOCK_CONTENT_OWNER_ONLY_RESULT);
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('404s whoever the content gate turns away, before writing', async () => {
    vi.mocked(requireContentEditor).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
    );

    await expect(create()).rejects.toThrow(
      NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND,
    );
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it.each([
    {
      case: 'a type from another section',
      section: CONTENT_SECTION.LINKS,
      type: TOPIC_TYPE_NAME,
    },
    {
      case: 'a section with no list',
      section: CONTENT_SECTION.SITE_DETAILS,
      type: 'settings_site',
    },
    {
      case: 'an unknown section',
      section: CONTENT_SECTION.TRASH,
      type: MOCK_LINK_TYPE_NAME,
    },
    {
      case: 'edits of another type',
      section: CONTENT_SECTION.LINKS,
      type: MOCK_LINK_TYPE_NAME,
      edits: mockLinkDocument({ _type: TOPIC_TYPE_NAME }),
    },
    {
      case: 'a page that always exists',
      section: CONTENT_SECTION.PAGES,
      type: mockHomePageDocument()._type,
      expected: MOCK_CONTENT_PERMANENT_RESULT,
    },
  ])(
    'refuses $case',
    async ({
      section,
      type,
      edits,
      expected = MOCK_CONTENT_NOT_FOUND_RESULT,
    }) => {
      await expect(create(section, type, edits)).resolves.toEqual(expected);
      expect(saveDraft).not.toHaveBeenCalled();
    },
  );

  it.each([
    { member: 'the owner', context: mockMembershipContext(CONTEXT.tenant) },
    { member: 'an editor', context: CONTEXT },
    {
      member: 'an operator',
      context: mockOperatorMembershipContext(CONTEXT.tenant),
    },
  ])(
    'refuses $member a new post at the content ceiling',
    async ({ context }) => {
      vi.mocked(requireContentEditor).mockResolvedValueOnce(context);
      vi.mocked(isAtContentCeiling).mockResolvedValueOnce(true);

      await expect(
        create(CONTENT_SECTION.POSTS, POST_PAGE_TYPE),
      ).resolves.toEqual(MOCK_CONTENT_AT_CEILING_RESULT);
      expect(isAtContentCeiling).toHaveBeenCalledExactlyOnceWith(
        CONTEXT.tenant.id,
        POST_PAGE_TYPE,
      );
      expect(saveDraft).not.toHaveBeenCalled();
    },
  );

  it('refuses a post kept as a copy at the content ceiling', async () => {
    vi.mocked(isAtContentCeiling).mockResolvedValueOnce(true);

    await expect(
      create(CONTENT_SECTION.POSTS, POST_PAGE_TYPE, mockPostDocument()),
    ).resolves.toEqual(MOCK_CONTENT_AT_CEILING_RESULT);
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('refuses on an archived site', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockEditorMembershipContext(
        mockReadyTenant({ deprovisionedAt: MOCK_ARCHIVED_AT }),
      ),
    );

    await expect(create()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DOCUMENT_REFUSAL.ARCHIVED,
    });
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('logs and reports a failed save', async () => {
    saveDraft.mockResolvedValueOnce(errorResult(undefined));

    await expect(create()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      CONTENT_DOCUMENT_LOG.CREATE_FAILED,
      { tenantId: CONTEXT.tenant.id, documentId: MOCK_NEW_DOCUMENT_ID },
    );
  });
});

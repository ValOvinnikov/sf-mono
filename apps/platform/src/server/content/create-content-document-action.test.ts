import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  CONTENT_DOCUMENT_LOG,
  CONTENT_DOCUMENT_REFUSAL,
} from '@platform/constants/content-list';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_CONTENT_MODEL_CONTEXT,
  MOCK_LINK_TYPE_NAME,
  MOCK_POST_SLUG,
  mockLinkDocument,
  mockPostDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CONTENT_NOT_FOUND_RESULT,
  MOCK_NEW_DOCUMENT_ID,
} from '@platform/testing/content-editor/list-fixtures';
import { mockEditorMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME, NEXT_NAVIGATION_ERROR } from '@shinefold/config';
import { LINK_TYPE, POST_PAGE_TYPE } from '@shinefold/config/constants';
import { LANGUAGE_FIELD, SLUG_FIELD } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { errorResult, okResult } from '@shinefold/utils';

import { createContentDocumentAction } from './create-content-document-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/build-content-model-context', () => ({
  buildContentModelContext: vi.fn(async () => MOCK_CONTENT_MODEL_CONTEXT),
}));
vi.mock('@platform/utils/logger/logger');
vi.mock('./kind-template');
vi.mock('@shinefold/db', () => ({
  queries: { contentDocuments: { saveContentDocumentDraft: vi.fn() } },
}));

const TOPIC_TYPE_NAME = 'blog_topic';
const CONTEXT = mockEditorMembershipContext(mockReadyTenant());
const saveDraft = vi.mocked(queries.contentDocuments.saveContentDocumentDraft);

const create = (
  section: string = CONTENT_SECTION.LINKS,
  type = MOCK_LINK_TYPE_NAME,
  edits?: TContentDocument,
) => createContentDocumentAction(MOCK_TENANT_ID, section, type, edits);

describe(createContentDocumentAction, () => {
  beforeEach(() => {
    vi.spyOn(crypto, 'randomUUID').mockReturnValue(
      MOCK_NEW_DOCUMENT_ID as ReturnType<typeof crypto.randomUUID>,
    );
    vi.mocked(requireContentEditor).mockResolvedValue(CONTEXT);
    saveDraft.mockResolvedValue(okResult({ revision: 1 }));
  });

  it('saves a draft with the type’s defaults and a new id, and returns the id', async () => {
    const result = await create();

    expect(saveDraft).toHaveBeenCalledExactlyOnceWith(
      CONTEXT.tenant.id,
      expect.objectContaining({
        _id: MOCK_NEW_DOCUMENT_ID,
        _type: MOCK_LINK_TYPE_NAME,
        linkType: LINK_TYPE.INTERNAL,
      }),
      undefined,
      CONTEXT.membership.userId,
    );
    expect(result).toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      id: MOCK_NEW_DOCUMENT_ID,
    });
  });

  it('starts a post in the site’s default language with Send to subscribers on', async () => {
    await create(CONTENT_SECTION.POSTS, POST_PAGE_TYPE);

    expect(saveDraft).toHaveBeenCalledExactlyOnceWith(
      CONTEXT.tenant.id,
      expect.objectContaining({
        _type: POST_PAGE_TYPE,
        [LANGUAGE_FIELD]: MOCK_CONTENT_MODEL_CONTEXT.defaultLanguage,
        sendToSubscribers: true,
      }),
      undefined,
      CONTEXT.membership.userId,
    );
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

  it('refuses edits of another type', async () => {
    const edits = mockLinkDocument({ _type: TOPIC_TYPE_NAME });

    await expect(
      create(CONTENT_SECTION.LINKS, MOCK_LINK_TYPE_NAME, edits),
    ).resolves.toEqual(MOCK_CONTENT_NOT_FOUND_RESULT);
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
  ])('refuses $case', async ({ section, type }) => {
    await expect(create(section, type)).resolves.toEqual(
      MOCK_CONTENT_NOT_FOUND_RESULT,
    );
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

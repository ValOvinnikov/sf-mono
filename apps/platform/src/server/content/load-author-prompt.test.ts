import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { getSession } from '@platform/server/auth/auth';
import { MOCK_SESSION_EXPIRES } from '@platform/testing/auth/fixtures';
import {
  MOCK_ACCOUNT_NAME,
  MOCK_AUTHOR_PERSON_ID,
  MOCK_PERSON_ROLE,
} from '@platform/testing/content-editor/author-fixtures';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_PERSON_NAME,
  mockLocalizedString,
} from '@platform/testing/content-editor/fixtures';
import {
  mockContentListRow,
  mockContentListTarget,
} from '@platform/testing/content-editor/list-fixtures';
import {
  mockEditorMembershipContext,
  mockOperatorMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { PERSON_TYPE } from '@shinefold/config/constants';
import { PERSON_ROLE_FIELD } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';

import { loadAuthorPrompt } from './load-author-prompt';

vi.mock('@platform/server/auth/auth');
vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: { listContentDocumentRows: vi.fn() },
    memberships: { getMemberAuthorPersonId: vi.fn() },
  },
}));

const CONTEXT = mockEditorMembershipContext(mockReadyTenant());
const POSTS_TARGET = mockContentListTarget({ section: CONTENT_SECTION.POSTS });
const { listContentDocumentRows: listRows } = vi.mocked(
  queries.contentDocuments,
);
const getAuthorPersonId = vi.mocked(
  queries.memberships.getMemberAuthorPersonId,
);

describe(loadAuthorPrompt, () => {
  beforeEach(() => {
    getAuthorPersonId.mockResolvedValue(undefined);
    listRows.mockResolvedValue([
      mockContentListRow({
        id: MOCK_AUTHOR_PERSON_ID,
        type: PERSON_TYPE,
        title: MOCK_PERSON_NAME,
        values: { [PERSON_ROLE_FIELD]: mockLocalizedString(MOCK_PERSON_ROLE) },
      }),
      mockContentListRow({
        id: MOCK_CONTENT_DOCUMENT_ID,
        type: PERSON_TYPE,
        title: undefined,
      }),
    ]);
    vi.mocked(getSession).mockResolvedValue({
      user: { id: CONTEXT.membership.userId, name: MOCK_ACCOUNT_NAME },
      expires: MOCK_SESSION_EXPIRES,
    });
  });

  it('offers a member with no linked person the site’s named people', async () => {
    const prompt = await loadAuthorPrompt(CONTEXT, POSTS_TARGET);

    expect(getAuthorPersonId).toHaveBeenCalledExactlyOnceWith(
      CONTEXT.tenant.id,
      CONTEXT.membership.userId,
    );
    expect(prompt).toEqual({
      people: [
        {
          id: MOCK_AUTHOR_PERSON_ID,
          name: MOCK_PERSON_NAME,
          role: MOCK_PERSON_ROLE,
        },
      ],
      accountName: MOCK_ACCOUNT_NAME,
    });
  });

  it('asks nothing of a member already linked to a person', async () => {
    getAuthorPersonId.mockResolvedValueOnce(MOCK_AUTHOR_PERSON_ID);

    const prompt = await loadAuthorPrompt(CONTEXT, POSTS_TARGET);

    expect(prompt).toBeUndefined();
    expect(listRows).not.toHaveBeenCalled();
  });

  it('asks nothing on an archived site', async () => {
    const prompt = await loadAuthorPrompt(
      mockEditorMembershipContext(
        mockReadyTenant({ deprovisionedAt: MOCK_ARCHIVED_AT }),
      ),
      POSTS_TARGET,
    );

    expect(prompt).toBeUndefined();
    expect(getAuthorPersonId).not.toHaveBeenCalled();
  });

  it('asks nothing of an operator', async () => {
    const prompt = await loadAuthorPrompt(
      mockOperatorMembershipContext(mockReadyTenant()),
      POSTS_TARGET,
    );

    expect(prompt).toBeUndefined();
    expect(getAuthorPersonId).not.toHaveBeenCalled();
  });

  it('asks nothing in a section whose content has no author', async () => {
    const prompt = await loadAuthorPrompt(CONTEXT, mockContentListTarget());

    expect(prompt).toBeUndefined();
    expect(getAuthorPersonId).not.toHaveBeenCalled();
  });
});

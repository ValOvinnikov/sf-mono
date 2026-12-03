import {
  AUTHOR_LINK_FIELD_ERROR,
  AUTHOR_LINK_LOG,
} from '@platform/constants/author-link';
import { CONTENT_DOCUMENT_REFUSAL } from '@platform/constants/content-list';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { MOCK_AUTHOR_PERSON_ID } from '@platform/testing/content-editor/author-fixtures';
import { MOCK_PERSON_NAME } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CONTENT_NOT_FOUND_RESULT,
  MOCK_NEW_DOCUMENT_ID,
} from '@platform/testing/content-editor/list-fixtures';
import { mockContentProblem } from '@platform/testing/content-editor/problem-fixtures';
import {
  mockEditorMembershipContext,
  mockOperatorMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { contentPreviewTitlePath } from '@platform/utils/content-document-title/content-document-title';
import { logger } from '@platform/utils/logger/logger';
import {
  ACTION_OUTCOME,
  ERROR_CODE,
  NEXT_NAVIGATION_ERROR,
} from '@shinefold/config';
import { CONTENT_RULE, PERSON_TYPE } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { errorResult, okResult } from '@shinefold/utils';

import { linkAuthorAction, type TAuthorLinkChoice } from './link-author-action';
import { publishNewPerson } from './publish-new-person';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/logger/logger');
vi.mock('./publish-new-person', () => ({ publishNewPerson: vi.fn() }));
vi.mock('@shinefold/db', () => ({
  queries: { memberships: { setMemberAuthorPersonId: vi.fn() } },
}));

const CONTEXT = mockEditorMembershipContext(mockReadyTenant());
const MOCK_NAME_FIELD = contentPreviewTitlePath(PERSON_TYPE);
const setLink = vi.mocked(queries.memberships.setMemberAuthorPersonId);

const link = (choice: TAuthorLinkChoice) =>
  linkAuthorAction(MOCK_TENANT_ID, choice);

describe(linkAuthorAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(CONTEXT);
    vi.mocked(publishNewPerson).mockResolvedValue(
      okResult(MOCK_NEW_DOCUMENT_ID),
    );
    setLink.mockImplementation(async (_tenantId, _userId, personId) =>
      okResult(personId ?? undefined),
    );
  });

  it('links the member to the person they chose', async () => {
    const result = await link({ personId: MOCK_AUTHOR_PERSON_ID });

    expect(setLink).toHaveBeenCalledExactlyOnceWith(
      CONTEXT.tenant.id,
      CONTEXT.membership.userId,
      MOCK_AUTHOR_PERSON_ID,
    );
    expect(publishNewPerson).not.toHaveBeenCalled();
    expect(result).toEqual({ outcome: ACTION_OUTCOME.SUCCESS });
  });

  it('clears the link when the member says the person is not them', async () => {
    const result = await link({ personId: null });

    expect(setLink).toHaveBeenCalledExactlyOnceWith(
      CONTEXT.tenant.id,
      CONTEXT.membership.userId,
      null,
    );
    expect(publishNewPerson).not.toHaveBeenCalled();
    expect(result).toEqual({ outcome: ACTION_OUTCOME.SUCCESS });
  });

  it('publishes a person with the trimmed name and links the member to it', async () => {
    const result = await link({ name: ` ${MOCK_PERSON_NAME} ` });

    expect(publishNewPerson).toHaveBeenCalledExactlyOnceWith(
      CONTEXT.tenant,
      CONTEXT.membership.userId,
      MOCK_PERSON_NAME,
    );
    expect(setLink).toHaveBeenCalledExactlyOnceWith(
      CONTEXT.tenant.id,
      CONTEXT.membership.userId,
      MOCK_NEW_DOCUMENT_ID,
    );
    expect(result).toEqual({ outcome: ACTION_OUTCOME.SUCCESS });
  });

  it('refuses an empty name and creates nothing', async () => {
    const result = await link({ name: ' ' });

    expect(result).toEqual({
      outcome: ACTION_OUTCOME.INVALID,
      fieldErrors: {
        name: { reason: AUTHOR_LINK_FIELD_ERROR.NAME_REQUIRED },
      },
    });
    expect(publishNewPerson).not.toHaveBeenCalled();
    expect(setLink).not.toHaveBeenCalled();
  });

  it('refuses a name the content model rejects, with its rule, and links nothing', async () => {
    const problem = {
      ...mockContentProblem([MOCK_NAME_FIELD]),
      code: CONTENT_RULE.MAX,
      params: { limit: MOCK_PERSON_NAME.length },
    };
    vi.mocked(publishNewPerson).mockResolvedValueOnce(errorResult(problem));

    const result = await link({ name: MOCK_PERSON_NAME });

    expect(result).toEqual({
      outcome: ACTION_OUTCOME.INVALID,
      fieldErrors: {
        name: {
          reason: CONTENT_RULE.MAX,
          values: { limit: MOCK_PERSON_NAME.length },
        },
      },
    });
    expect(setLink).not.toHaveBeenCalled();
  });

  it('404s whoever the content gate turns away, before writing', async () => {
    vi.mocked(requireContentEditor).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
    );

    await expect(link({ personId: MOCK_AUTHOR_PERSON_ID })).rejects.toThrow(
      NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND,
    );
    expect(setLink).not.toHaveBeenCalled();
  });

  it.each([
    { case: 'a malformed site id', tenantId: MOCK_PERSON_NAME },
    {
      case: 'a choice with neither a person nor a name',
      tenantId: MOCK_TENANT_ID,
    },
  ])('refuses $case', async ({ tenantId }) => {
    const result = await linkAuthorAction(tenantId, {} as TAuthorLinkChoice);

    expect(result).toEqual(MOCK_CONTENT_NOT_FOUND_RESULT);
    expect(requireContentEditor).not.toHaveBeenCalled();
  });

  it('refuses an operator, who has no membership to link', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockOperatorMembershipContext(mockReadyTenant()),
    );

    const result = await link({ personId: MOCK_AUTHOR_PERSON_ID });

    expect(result).toEqual(MOCK_CONTENT_NOT_FOUND_RESULT);
    expect(setLink).not.toHaveBeenCalled();
  });

  it('refuses on an archived site', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockEditorMembershipContext(
        mockReadyTenant({ deprovisionedAt: MOCK_ARCHIVED_AT }),
      ),
    );

    const result = await link({ name: MOCK_PERSON_NAME });

    expect(result).toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DOCUMENT_REFUSAL.ARCHIVED,
    });
    expect(publishNewPerson).not.toHaveBeenCalled();
  });

  it('refuses a person who is no longer a live person of the site', async () => {
    setLink.mockResolvedValueOnce(errorResult(ERROR_CODE.DB_NOT_FOUND));

    const result = await link({ personId: MOCK_AUTHOR_PERSON_ID });

    expect(result).toEqual(MOCK_CONTENT_NOT_FOUND_RESULT);
  });

  it('logs and reports a person that could not be published', async () => {
    vi.mocked(publishNewPerson).mockResolvedValueOnce(errorResult(undefined));

    const result = await link({ name: MOCK_PERSON_NAME });

    expect(result).toEqual({ outcome: ACTION_OUTCOME.SERVER_ERROR });
    expect(setLink).not.toHaveBeenCalled();
    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      AUTHOR_LINK_LOG.LINK_FAILED,
      { tenantId: CONTEXT.tenant.id },
    );
  });

  it('logs and reports a link that throws', async () => {
    setLink.mockRejectedValueOnce(new Error());

    const result = await link({ personId: MOCK_AUTHOR_PERSON_ID });
    const [[event] = []] = vi.mocked(logger.error).mock.calls;

    expect(result).toEqual({ outcome: ACTION_OUTCOME.SERVER_ERROR });
    expect(event).toBe(AUTHOR_LINK_LOG.LINK_FAILED);
  });
});

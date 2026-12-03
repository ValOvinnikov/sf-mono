import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { MOCK_AUTHOR_PERSON_ID } from '@platform/testing/content-editor/author-fixtures';
import { mockContentListTarget } from '@platform/testing/content-editor/list-fixtures';
import {
  mockEditorMembershipContext,
  mockOperatorMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { queries } from '@shinefold/db';

import { loadPersonLink } from './load-person-link';

vi.mock('@shinefold/db', () => ({
  queries: { memberships: { getMemberAuthorPersonId: vi.fn() } },
}));

const CONTEXT = mockEditorMembershipContext(mockReadyTenant());
const PEOPLE_TARGET = mockContentListTarget({
  section: CONTENT_SECTION.PEOPLE,
});
const getAuthorPersonId = vi.mocked(
  queries.memberships.getMemberAuthorPersonId,
);

describe(loadPersonLink, () => {
  beforeEach(() => {
    getAuthorPersonId.mockResolvedValue(MOCK_AUTHOR_PERSON_ID);
  });

  it('gives a member the person they are linked to', async () => {
    const link = await loadPersonLink(CONTEXT, PEOPLE_TARGET);

    expect(getAuthorPersonId).toHaveBeenCalledExactlyOnceWith(
      CONTEXT.tenant.id,
      CONTEXT.membership.userId,
    );
    expect(link).toEqual({ linkedPersonId: MOCK_AUTHOR_PERSON_ID });
  });

  it('gives a member with no linked person an empty link they can set', async () => {
    getAuthorPersonId.mockResolvedValueOnce(undefined);

    const link = await loadPersonLink(CONTEXT, PEOPLE_TARGET);

    expect(link).toEqual({ linkedPersonId: undefined });
  });

  it('gives an operator no link', async () => {
    const link = await loadPersonLink(
      mockOperatorMembershipContext(mockReadyTenant()),
      PEOPLE_TARGET,
    );

    expect(link).toBeUndefined();
    expect(getAuthorPersonId).not.toHaveBeenCalled();
  });

  it('gives no link on an archived site', async () => {
    const link = await loadPersonLink(
      mockEditorMembershipContext(
        mockReadyTenant({ deprovisionedAt: MOCK_ARCHIVED_AT }),
      ),
      PEOPLE_TARGET,
    );

    expect(link).toBeUndefined();
    expect(getAuthorPersonId).not.toHaveBeenCalled();
  });

  it('gives no link outside the people section', async () => {
    const link = await loadPersonLink(CONTEXT, mockContentListTarget());

    expect(link).toBeUndefined();
    expect(getAuthorPersonId).not.toHaveBeenCalled();
  });
});

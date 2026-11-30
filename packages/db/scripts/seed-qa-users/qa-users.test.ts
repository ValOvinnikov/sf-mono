import { faker } from '@faker-js/faker';
import { AUTH_APP } from '@shinefold/config/constants';
import { ADMIN_ROLE, MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import { mockTenant } from '@shinefold/db/testing/tenants/fixtures';

import { listQaUsers } from './qa-users';

faker.seed(8292);

const MOCK_FIRST_TENANT = mockTenant();
const MOCK_SECOND_TENANT = mockTenant();

function grantsOf(tenantId: string) {
  return listQaUsers([MOCK_FIRST_TENANT, MOCK_SECOND_TENANT]).flatMap(
    ({ grant, app }) =>
      'tenantId' in grant && grant.tenantId === tenantId
        ? [{ role: grant.membershipRole, app }]
        : [],
  );
}

describe(listQaUsers, () => {
  it('lists one platform user per operator role', () => {
    const operators = listQaUsers([]).map(({ grant, app }) => ({ grant, app }));

    expect(operators).toEqual(
      Object.values(ADMIN_ROLE).map((adminRole) => ({
        grant: { adminRole },
        app: AUTH_APP.PLATFORM,
      })),
    );
  });

  it('gives the first tenant an owner, an editor and a site reader', () => {
    expect(grantsOf(MOCK_FIRST_TENANT.id)).toEqual(
      expect.arrayContaining([
        { role: MEMBERSHIP_ROLE.OWNER, app: AUTH_APP.PLATFORM },
        { role: MEMBERSHIP_ROLE.EDITOR, app: AUTH_APP.PLATFORM },
        { role: MEMBERSHIP_ROLE.READER, app: AUTH_APP.SITE },
      ]),
    );
  });

  it('gives every other tenant an owner and a site reader only', () => {
    expect(grantsOf(MOCK_SECOND_TENANT.id)).toEqual([
      { role: MEMBERSHIP_ROLE.OWNER, app: AUTH_APP.PLATFORM },
      { role: MEMBERSHIP_ROLE.READER, app: AUTH_APP.SITE },
    ]);
  });

  it('gives every user its own email', () => {
    const emails = listQaUsers([MOCK_FIRST_TENANT, MOCK_SECOND_TENANT]).map(
      ({ email }) => email,
    );

    expect(new Set(emails).size).toBe(emails.length);
  });
});

import { expectPageRenders } from './helpers/expect-page-renders';
import { findScratchTenant } from './helpers/find-tenant';
import { platformPages, tenantPages } from './helpers/operator-page-catalog';
import { qaOperatorSessionToken } from './helpers/qa-env';
import { test } from './helpers/test';

test.beforeEach(async ({ signIn }) => {
  await signIn(qaOperatorSessionToken());
});

for (const { name, path, heading } of Object.values(platformPages)) {
  test(`the operator ${name} page renders with no console errors`, async ({
    page,
  }) => {
    await expectPageRenders(page, path, heading);
  });
}

for (const { name, path, heading } of Object.values(tenantPages)) {
  test(`the Scratch tenant's ${name} page renders with no console errors`, async ({
    page,
  }) => {
    const tenant = await findScratchTenant(page);

    await expectPageRenders(page, path(tenant.id), heading(tenant));
  });
}

// Seeds one QA fixture into a dev tenant's dataset; manual, human-run only. Usage: docs/context/getting-started.md.
import { createClient } from '@sanity/client';

import { parseQaSeedArgs } from '@shinefold/studio/qa-seed/qa-seed-args';
import {
  assertQaSeedDataset,
  seedQaTenant,
} from '@shinefold/studio/qa-seed/seed-qa-tenant';
import { STUDIO_API_VERSION } from '@shinefold/studio/studio-api-version';

const main = async () => {
  const { fixture, projectId, dataset } = parseQaSeedArgs(
    process.argv.slice(2),
  );
  assertQaSeedDataset(dataset);

  const token = process.env['SANITY_AUTH_TOKEN'];
  if (!token) {
    throw new Error(
      'Missing SANITY_AUTH_TOKEN: a write token for the tenant project.',
    );
  }

  const client = createClient({
    projectId,
    dataset,
    token,
    apiVersion: STUDIO_API_VERSION,
    useCdn: false,
  });
  const count = await seedQaTenant({
    client,
    fixture,
    publishedAt: new Date().toISOString(),
  });
  console.log(
    `Seeded ${count} ${fixture} documents into ${projectId}/${dataset}.`,
  );
};

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

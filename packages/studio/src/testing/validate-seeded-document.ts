import { faker } from '@faker-js/faker';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { buildStudioConfig } from '@shinefold/studio/studio-config';
import { prepareConfig, type Schema } from 'sanity';

export const MOCK_SEEDED_AT = '2026-01-01T00:00:00Z';

export const buildSeededSchema = (
  defaultLocale: TLocaleIsoCode,
  liveLocales: TLocaleIsoCode[] = [defaultLocale],
): Schema =>
  prepareConfig(
    buildStudioConfig({
      projectId: faker.string.alphanumeric(8),
      dataset: faker.lorem.word(),
      title: faker.lorem.words(2),
      defaultLocale,
      liveLocales,
    }),
  ).workspaces[0]!.schema;

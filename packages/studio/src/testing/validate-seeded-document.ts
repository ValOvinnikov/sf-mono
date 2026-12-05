import { faker } from '@faker-js/faker';
import { validateDocument, type ValidationClient } from '@sanity/validation';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { MOCK_PLACEHOLDER_IMAGES } from '@shinefold/config/testing/placeholder-images';
import { buildStudioConfig } from '@shinefold/studio/studio-config';
import { mockGroqFetch } from '@shinefold/studio/testing/mock-groq-fetch';
import { isPlainObject } from '@shinefold/utils/primitives';
import {
  prepareConfig,
  type SanityDocument,
  type Schema,
  type SchemaType,
} from 'sanity';

type TSeededDocument = { _id: string; _type: string };

export const MOCK_SEEDED_AT = '2026-01-01T00:00:00Z';

const MOCK_PLACEHOLDER_ASSETS = Object.values(MOCK_PLACEHOLDER_IMAGES).map(
  (_id) => ({ _id, _type: 'sanity.imageAsset' }),
);

const createDatasetClient = (documents: unknown[]): ValidationClient => {
  const client = {
    fetch: mockGroqFetch(documents),
    withConfig: () => client,
  };

  return client as unknown as ValidationClient;
};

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

export const validateSeededDocument = async (
  schema: Schema,
  document: TSeededDocument,
  dataset: readonly TSeededDocument[],
) => {
  const datasetWithAssets = [...dataset, ...MOCK_PLACEHOLDER_ASSETS];
  const { markers } = await validateDocument({
    document: {
      ...document,
      _createdAt: MOCK_SEEDED_AT,
      _updatedAt: MOCK_SEEDED_AT,
      _rev: faker.string.alphanumeric(12),
    } as SanityDocument,
    schema,
    client: createDatasetClient(datasetWithAssets),
    getDocumentExists: async ({ id }) =>
      datasetWithAssets.some(({ _id }) => _id === id),
  });

  return markers;
};

type TSeededValue = { _type?: string } & Record<string, unknown>;

const isSeededObject = (value: unknown): value is TSeededValue =>
  isPlainObject(value);

export const undeclaredArrayItems = (
  type: SchemaType,
  value: unknown,
  path: string,
): string[] => {
  if (type.jsonType === 'array' && Array.isArray(value)) {
    return value.flatMap((item: unknown, index) => {
      if (!isSeededObject(item)) return [];
      const itemPath = `${path}[${index}]`;
      const member = type.of.find(({ name }) => name === item._type);

      return member
        ? undeclaredArrayItems(member, item, itemPath)
        : [`${itemPath} ${item._type}`];
    });
  }

  if (type.jsonType === 'object' && isSeededObject(value)) {
    return type.fields.flatMap((field) =>
      undeclaredArrayItems(
        field.type,
        value[field.name],
        `${path}.${field.name}`,
      ),
    );
  }

  return [];
};

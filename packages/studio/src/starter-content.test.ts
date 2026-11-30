import { faker } from '@faker-js/faker';
import { buildGrowthLayer, buildStarterDocuments } from '@shinefold/config';
import {
  LOCALE_ISO_CODES,
  SITE_TYPE,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import { MOCK_PLACEHOLDER_IMAGES } from '@shinefold/config/testing/placeholder-images';
import { siteSettingsSchema } from '@shinefold/studio/schema-types/documents/settings/site-settings/site-settings';
import {
  buildSeededSchema,
  MOCK_SEEDED_AT,
  undeclaredArrayItems,
  validateSeededDocument,
} from '@shinefold/studio/testing/validate-seeded-document';
import { isNull } from '@shinefold/utils/primitives';
import type { Schema } from 'sanity';

vi.mock('sanity/structure');
vi.mock('sanity-plugin-media');
vi.mock('@sanity/vision');

faker.seed(6017);

const MOCK_SITE_NAME = faker.company.name();

const FREE_LAYER = 'Free';
const GROWTH_LAYER = 'Growth';

const STARTER_SITE_TYPES = [
  SITE_TYPE.BLOG,
  SITE_TYPE.PORTFOLIO,
  SITE_TYPE.PERSONAL,
  SITE_TYPE.DOCS,
  SITE_TYPE.BUSINESS,
  SITE_TYPE.PRODUCT,
  SITE_TYPE.BLANK,
] as const;

type TStarterDocument = ReturnType<typeof buildStarterDocuments>[number];

const buildDocuments = (
  siteType: (typeof STARTER_SITE_TYPES)[number],
  locale: TLocaleIsoCode,
) =>
  buildStarterDocuments({
    siteType,
    siteName: MOCK_SITE_NAME,
    locale,
    publishedAt: MOCK_SEEDED_AT,
  });

const withGrowthLayer = (
  siteType: (typeof STARTER_SITE_TYPES)[number],
  locale: TLocaleIsoCode,
) => {
  const layer = buildGrowthLayer({
    siteType,
    locale,
    placeholderImages: MOCK_PLACEHOLDER_IMAGES,
  });
  if (isNull(layer)) return [];

  const growthSlots = layer.homeSlots.map(({ slot }) => slot);
  const starterDocuments = buildDocuments(siteType, locale).map((document) =>
    document._type === 'template_home'
      ? { ...document, modules: [...(document.modules ?? []), ...growthSlots] }
      : document,
  );
  const dataset = [...starterDocuments, ...layer.documents];
  const homeTemplate = starterDocuments.find(
    ({ _type }) => _type === 'template_home',
  )!;

  return [homeTemplate, ...layer.documents].map((document) => ({
    siteType,
    layer: GROWTH_LAYER,
    _type: document._type,
    _id: document._id,
    document,
    dataset,
  }));
};

describe(buildStarterDocuments, () => {
  describe.each(Object.values(LOCALE_ISO_CODES))(
    'on a Studio whose default language is %s',
    (defaultLocale) => {
      let schema: Schema;

      beforeAll(() => {
        schema = buildSeededSchema(defaultLocale);
      });

      const validateStarterDocument = (
        document: TStarterDocument,
        dataset: TStarterDocument[],
      ) => validateSeededDocument(schema, document, dataset);

      const starterCases = STARTER_SITE_TYPES.flatMap((siteType) => {
        const dataset = buildDocuments(siteType, defaultLocale);

        return dataset.map((document) => ({
          siteType,
          layer: FREE_LAYER,
          _type: document._type,
          _id: document._id,
          document,
          dataset,
        }));
      });
      const cases = [
        ...starterCases,
        ...STARTER_SITE_TYPES.flatMap((siteType) =>
          withGrowthLayer(siteType, defaultLocale),
        ),
      ];

      it.each(cases)(
        '$siteType $layer $_type $_id passes Studio validation',
        async ({ document, dataset }) => {
          expect(await validateStarterDocument(document, dataset)).toEqual([]);
        },
      );

      it.each(cases)(
        '$siteType $layer $_type $_id seeds every array item as a member its field declares',
        ({ document }) => {
          const documentType = schema.get(document._type)!;

          expect(
            undeclaredArrayItems(documentType, document, document._id),
          ).toEqual([]);
        },
      );

      describe('with a broken site settings document', () => {
        const blogDocuments = buildDocuments(SITE_TYPE.BLOG, defaultLocale);
        const siteSettings = blogDocuments.find(
          (document) => document._type === siteSettingsSchema.name,
        )!;

        it('reports an error when a required field is missing', async () => {
          const markers = await validateStarterDocument(
            { ...siteSettings, currency: undefined },
            blogDocuments,
          );

          expect(
            markers.map(({ level, path }) => ({ level, path })),
          ).toContainEqual({ level: 'error', path: ['currency'] });
        });
      });
    },
  );
});

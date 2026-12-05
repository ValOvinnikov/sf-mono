import { faker } from '@faker-js/faker';
import {
  buildQaFixtureDocuments,
  qaFixtureLiveLocales,
  STARTER_DOCUMENT_IDS,
} from '@shinefold/config';
import {
  getModulePack,
  MODULE_PACK,
  QA_FIXTURE,
  type TQaFixture,
} from '@shinefold/config/constants';
import { TRANSLATION_METADATA_TYPE } from '@shinefold/config/content-model';
import { MOCK_PLACEHOLDER_IMAGES } from '@shinefold/config/testing/placeholder-images';
import {
  buildSeededSchema,
  MOCK_SEEDED_AT,
  undeclaredArrayItems,
  validateSeededDocument,
} from '@shinefold/studio/testing/validate-seeded-document';
import { collectReferenceIds } from '@shinefold/utils/sanity-document-id';
import type { Schema } from 'sanity';

vi.mock('sanity/structure');
vi.mock('sanity-plugin-media');
vi.mock('@sanity/vision');

faker.seed(8292);

const MODULE_TYPE_PREFIX = 'module_';

const buildFixture = (fixture: TQaFixture) =>
  buildQaFixtureDocuments({
    fixture,
    publishedAt: MOCK_SEEDED_AT,
    placeholderImages: MOCK_PLACEHOLDER_IMAGES,
  });

const buildFixtureSchema = (fixture: TQaFixture) => {
  const liveLocales = qaFixtureLiveLocales(fixture);

  return buildSeededSchema(liveLocales[0], liveLocales);
};

describe(buildQaFixtureDocuments, () => {
  describe.each(Object.values(QA_FIXTURE))('the %s fixture', (fixture) => {
    const dataset = buildFixture(fixture);
    const ids = dataset.map(({ _id }) => _id);
    const cases = dataset.map((document) => ({ _id: document._id, document }));
    let schema: Schema;

    beforeAll(() => {
      schema = buildFixtureSchema(fixture);
    });

    it('gives every document its own id', () => {
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('references only documents and images it seeds', () => {
      const seeded = new Set([
        ...ids,
        ...Object.values(MOCK_PLACEHOLDER_IMAGES),
      ]);
      const missing = dataset.flatMap((document) =>
        collectReferenceIds(document).filter((id) => !seeded.has(id)),
      );

      expect(missing).toEqual([]);
    });

    it.each(cases)('$_id passes Studio validation', async ({ document }) => {
      expect(await validateSeededDocument(schema, document, dataset)).toEqual(
        [],
      );
    });

    it.each(cases)(
      '$_id seeds every array item as a member its field declares',
      ({ document }) => {
        expect(
          undeclaredArrayItems(
            schema.get(document._type)!,
            document,
            document._id,
          ),
        ).toEqual([]);
      },
    );
  });

  it.each([QA_FIXTURE.GROWTH_EN, QA_FIXTURE.GROWTH_NL])(
    'seeds every module type in the %s fixture',
    (fixture) => {
      const moduleTypes = buildFixtureSchema(fixture)
        .getTypeNames()
        .filter((name) => name.startsWith(MODULE_TYPE_PREFIX));
      const seededTypes = new Set<string>(
        buildFixture(fixture).map(({ _type }) => _type),
      );

      expect(moduleTypes.filter((type) => !seededTypes.has(type))).toEqual([]);
    },
  );

  it('seeds a Growth-only module on a page of the Free fixture', () => {
    const dataset = buildFixture(QA_FIXTURE.FREE);
    const referencedIds = new Set(
      dataset
        .filter(({ _type }) => _type.startsWith('template_'))
        .flatMap((template) => collectReferenceIds(template)),
    );

    expect(
      dataset.filter(
        ({ _id, _type }) =>
          referencedIds.has(_id) && getModulePack(_type) === MODULE_PACK.GROWTH,
      ),
    ).not.toEqual([]);
  });

  it('seeds a newsletter signup on the home page of the Scratch fixture', () => {
    const dataset = buildFixture(QA_FIXTURE.SCRATCH);
    const homeTemplate = dataset.find(
      ({ _id }) => _id === STARTER_DOCUMENT_IDS.HOME_TEMPLATE,
    );
    const referencedIds = new Set(
      homeTemplate ? collectReferenceIds(homeTemplate) : [],
    );

    expect(
      dataset.filter(
        ({ _id, _type }) =>
          referencedIds.has(_id) && _type === 'module_newsletter',
      ),
    ).not.toEqual([]);
  });

  it('lists the second-level guides in the Docs side navigation', () => {
    const guidesRoot = buildFixture(QA_FIXTURE.DOCS).find(
      ({ _id }) => _id === STARTER_DOCUMENT_IDS.DOCS_GUIDES,
    );

    expect(guidesRoot).toMatchObject({
      sectionNavigation: true,
      showSubPagesInNavigation: true,
    });
  });

  it('links a Dutch Home to the English one in the GROWTH_EN fixture', () => {
    const dataset = buildFixture(QA_FIXTURE.GROWTH_EN);
    const homeIds = dataset
      .filter(({ _type }) => _type === 'page_home')
      .map(({ _id }) => _id);
    const groups = dataset.filter(
      ({ _type }) => _type === TRANSLATION_METADATA_TYPE,
    );

    expect(homeIds).toHaveLength(2);
    expect(
      groups.some((group) => {
        const linked = collectReferenceIds(group);
        return homeIds.every((id) => linked.includes(id));
      }),
    ).toBe(true);
  });
});

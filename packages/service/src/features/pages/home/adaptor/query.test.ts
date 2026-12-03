import { faker } from '@faker-js/faker';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import {
  HEADING_TEXT_PATH,
  mockRawCtaRef,
  mockRawFaqRef,
  mockRawHeroRef,
  mockRawHomePage,
  mockRawPostLatestRef,
} from '@shinefold/service/testing/pages/fixtures';
import {
  MOCK_TEMPLATE_REFERENCE,
  mockModuleReferences,
  mockTemplatedPageDocument,
  mockTemplateLayoutDocuments,
} from '@shinefold/service/testing/pages/template-layout/fixtures';
import { evaluateGroqExpression } from '@shinefold/service/testing/shared/groq';

import { homePageQuery } from './query';

faker.seed(6015102);

const { EN, NL, FR } = LOCALE_ISO_CODES;
const MOCK_EN_HOME_ID = faker.string.uuid();
const MOCK_NL_HOME_ID = faker.string.uuid();
const MOCK_EN_HEADING = faker.lorem.words(2);
const MOCK_NL_HEADING = faker.lorem.words(3);
const MOCK_META_TITLE = faker.lorem.words(2);

function run(dataset: unknown[], locale: string): Promise<unknown> {
  return evaluateGroqExpression(homePageQuery.query, dataset, null, {
    locale,
    defaultLocale: EN,
  });
}

describe('homePageQuery', () => {
  it.each([
    [
      'whose SEO openGraph has no image',
      mockRawHomePage({
        seo: {
          metaTitle: MOCK_META_TITLE,
          metaDescription: null,
          openGraph: { ogTitle: null, ogDescription: null, ogImage: null },
        },
      }),
    ],
    ['with a headingBlock and no hero', mockRawHomePage({ hero: null })],
  ])('parses a home page %s', (_, raw) => {
    expect(() => homePageQuery.parse(raw)).not.toThrow();
  });

  it.each([
    ['authored SEO', { ...mockRawHomePage(), seo: null }],
    ['heading block', { ...mockRawHomePage(), headingBlock: null }],
  ])('rejects a home page with no %s', (_, raw) => {
    expect(() => homePageQuery.parse(raw)).toThrow();
  });

  it('parses null as no matching page_home document', () => {
    expect(homePageQuery.parse(null)).toBeNull();
  });

  describe('language scoping', () => {
    function mockHomeDocument(id: string, heading: string, language?: string) {
      return {
        _id: id,
        _type: 'page_home',
        headingBlock: { heading },
        ...(language ? { language } : {}),
      };
    }

    const dataset = [
      mockHomeDocument(MOCK_EN_HOME_ID, MOCK_EN_HEADING, EN),
      mockHomeDocument(MOCK_NL_HOME_ID, MOCK_NL_HEADING, NL),
    ];

    it.each([
      [EN, MOCK_EN_HEADING],
      [NL, MOCK_NL_HEADING],
    ])('resolves the %s Home for its own language', async (locale, heading) => {
      expect(await run(dataset, locale)).toHaveProperty(
        HEADING_TEXT_PATH,
        heading,
      );
    });

    it('resolves nothing for a language without a Home', async () => {
      expect(await run(dataset, FR)).toBeNull();
    });

    it('resolves a Home with no language for the default language only', async () => {
      const legacy = [mockHomeDocument(MOCK_EN_HOME_ID, MOCK_EN_HEADING)];

      expect(await run(legacy, EN)).toHaveProperty(
        HEADING_TEXT_PATH,
        MOCK_EN_HEADING,
      );
      expect(await run(legacy, NL)).toBeNull();
    });

    it('lists the language of every Home as its translations', async () => {
      expect(await run(dataset, NL)).toHaveProperty('translations', [
        { language: EN },
        { language: NL },
      ]);
    });
  });

  describe('template layout', () => {
    function mockHomeDocument(
      id: string,
      language: string,
      fields: Record<string, unknown> = {},
    ) {
      return mockTemplatedPageDocument({
        _id: id,
        _type: 'page_home',
        language,
        headingBlock: { heading: id },
        ...fields,
      });
    }

    const templated = { template: MOCK_TEMPLATE_REFERENCE };
    const templateDocuments = mockTemplateLayoutDocuments({
      _type: 'template_home',
    });

    it.each([
      [EN, MOCK_EN_HOME_ID],
      [NL, MOCK_NL_HOME_ID],
    ])(
      'resolves the %s Home with its id and its template hero and modules',
      async (locale, id) => {
        const result = await run(
          [
            mockHomeDocument(MOCK_EN_HOME_ID, EN, templated),
            mockHomeDocument(MOCK_NL_HOME_ID, NL, templated),
            ...templateDocuments,
          ],
          locale,
        );

        expect(result).toHaveProperty('_id', id);
        expect(result).toHaveProperty('hero', mockRawHeroRef());
        expect(result).toHaveProperty('modules', [mockRawPostLatestRef()]);
      },
    );

    it('resolves the template hero and modules, then the Home own modules', async () => {
      const result = await run(
        [
          mockHomeDocument(MOCK_EN_HOME_ID, EN, {
            ...templated,
            modules: mockModuleReferences([mockRawFaqRef()]),
          }),
          ...mockTemplateLayoutDocuments({
            _type: 'template_home',
            modules: [mockRawCtaRef()],
          }),
          mockRawFaqRef(),
        ],
        EN,
      );

      expect(result).toHaveProperty('hero', mockRawHeroRef());
      expect(result).toHaveProperty('modules', [
        mockRawCtaRef(),
        mockRawFaqRef(),
      ]);
    });

    it('resolves no hero and no modules for a Home without a template', async () => {
      const result = await run([mockHomeDocument(MOCK_EN_HOME_ID, EN)], EN);

      expect(result).toHaveProperty('hero', null);
      expect(result).toHaveProperty('modules', []);
    });
  });
});

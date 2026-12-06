import { faker } from '@faker-js/faker';
import { MODULES_FIELD } from '@shinefold/config/content-model/fields';
import { moduleSlot } from '@shinefold/config/starter-content/starter-fields';
import { mockContentModelContext } from '@shinefold/config/testing/content-model/content-model-context';

import { CONTENT_RULE, DOCUMENT_KIND } from '@shinefold/config/constants';
import { validateContentDocument } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';

import { templateContentTypes } from './registry';

faker.seed(8465);

const MOCK_MODULE_KEY = faker.string.uuid();
const MOCK_HERO_ID = faker.string.uuid();
const HERO_FIELD = 'hero';

const validatePostIndexTemplateModule = (moduleType: string) =>
  validateContentDocument(
    {
      _type: 'template_postIndex',
      title: faker.lorem.words(2),
      [MODULES_FIELD]: [moduleSlot(MOCK_MODULE_KEY, moduleType)],
    },
    mockContentModelContext(),
  );

const validatePostIndexTemplateHero = (visibleDocuments: TContentDocument[]) =>
  validateContentDocument(
    {
      _type: 'template_postIndex',
      title: faker.lorem.words(2),
      [HERO_FIELD]: { _type: 'reference', _ref: MOCK_HERO_ID },
    },
    mockContentModelContext({ documents: visibleDocuments }),
  );

describe('templateContentTypes', () => {
  it('describes each template as shared by every language', () => {
    expect(
      templateContentTypes.map((type) =>
        'documentKind' in type ? type.documentKind : undefined,
      ),
    ).toStrictEqual(templateContentTypes.map(() => DOCUMENT_KIND.SHARED));
  });

  it.each(['module_postList', 'module_cta'])(
    'accepts a %s module on the post index template',
    (moduleType) => {
      expect(validatePostIndexTemplateModule(moduleType)).toStrictEqual([]);
    },
  );

  it('reports a module type the post index does not accept on its template', () => {
    expect(
      validatePostIndexTemplateModule('module_postRelated').map(
        ({ path, code }) => ({
          path,
          code,
        }),
      ),
    ).toStrictEqual([
      {
        path: [MODULES_FIELD, { _key: MOCK_MODULE_KEY }],
        code: CONTENT_RULE.MEMBER_TYPE_DECLARED,
      },
    ]);
  });

  it('accepts a hero module on the post index template hero', () => {
    expect(
      validatePostIndexTemplateHero([
        { _id: MOCK_HERO_ID, _type: 'module_heroBlog' },
      ]),
    ).toStrictEqual([]);
  });

  it('reports a module that is not a hero on the post index template hero', () => {
    expect(
      validatePostIndexTemplateHero([
        { _id: MOCK_HERO_ID, _type: 'module_cta' },
      ]).map(({ path, code }) => ({ path, code })),
    ).toStrictEqual([
      { path: [HERO_FIELD], code: CONTENT_RULE.MEMBER_TYPE_DECLARED },
    ]);
  });

  it('leaves a hero reference to a document it cannot see unreported', () => {
    expect(validatePostIndexTemplateHero([])).toStrictEqual([]);
  });
});

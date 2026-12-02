import { faker } from '@faker-js/faker';
import {
  MODULES_FIELD,
  SECTION_NAVIGATION_FIELD,
  SECTION_NAVIGATION_TITLE_FIELD,
  SHOW_SECTION_NAVIGATION_FIELD,
  TEMPLATE_FIELD,
} from '@shinefold/config/content-model/fields';
import {
  isFieldHidden,
  type TContentType,
  type TNamedField,
} from '@shinefold/config/content-model/format';
import { moduleSlot } from '@shinefold/config/starter-content/starter-fields';
import { mockContentModelContext } from '@shinefold/config/testing/content-model/content-model-context';
import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';
import { isDeepEqual } from 'remeda';

import {
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  MODULE_PACK,
  POST_PAGE_TYPE,
  RULE_LEVEL,
  TRANSLATED_PAGES,
} from '@shinefold/config/constants';
import { validateContentDocument } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';

import { pageContentTypes } from './registry';

faker.seed(8465);

const PAGE_TYPE_NAMES = pageContentTypes.map(({ name }) => name);
const MOCK_MODULE_KEY = faker.string.uuid();
const MOCK_ACCEPTED_TYPE = 'module_cta';
const MOCK_REJECTED_TYPE = 'module_heroStatement';
const MOCK_GROWTH_TYPE = 'module_pricing';

const findField = (
  type: TContentType,
  name: string,
): TMaybeUndefined<TNamedField> =>
  type.kind === CONTENT_TYPE_KIND.RICH_TEXT
    ? undefined
    : type.fields.find((field) => field.name === name);

const TEMPLATED_PAGE_TYPES = pageContentTypes
  .filter((type) => findField(type, TEMPLATE_FIELD))
  .map(({ name }) => name);

const validateOwnModule = (
  _type: string,
  moduleType: string,
  context = mockContentModelContext(),
) =>
  validateContentDocument(
    { _type, [MODULES_FIELD]: [moduleSlot(MOCK_MODULE_KEY, moduleType)] },
    context,
  );

const problemCodesAt = (
  problems: ReturnType<typeof validateOwnModule>,
  path: readonly unknown[],
) =>
  problems
    .filter((problem) => isDeepEqual(problem.path, path))
    .map(({ code }) => code);

const landingField = (name: string): TNamedField => {
  const landing = pageContentTypes.find(
    ({ name: typeName }) => typeName === 'page_landing',
  );
  const field = landing && findField(landing, name);

  if (!field) throw new Error(`page_landing has no ${name} field`);

  return field;
};

describe('pageContentTypes', () => {
  it('describes every translated page type once', () => {
    expect(PAGE_TYPE_NAMES).toStrictEqual(
      TRANSLATED_PAGES.map(({ type }) => type),
    );
  });

  it('never copies a template into a new translation', () => {
    const templateFields = pageContentTypes.flatMap(
      (type) => findField(type, TEMPLATE_FIELD) ?? [],
    );

    expect(templateFields).not.toHaveLength(0);
    expect(
      templateFields.every(
        ({ isCopiedToTranslation }) => isCopiedToTranslation === false,
      ),
    ).toBe(true);
  });

  it.each([
    { sectionNavigation: true, isHidden: false },
    { sectionNavigation: false, isHidden: true },
    { sectionNavigation: undefined, isHidden: true },
  ])(
    'shows the section sidebar title when section navigation is $sectionNavigation: $isHidden hidden',
    ({ sectionNavigation, isHidden }) => {
      const scope = mockFieldScope({
        document: { [SECTION_NAVIGATION_FIELD]: sectionNavigation },
      });

      expect(
        isFieldHidden(landingField(SECTION_NAVIGATION_TITLE_FIELD), scope),
      ).toBe(isHidden);
    },
  );

  it('shows the per-page section navigation switch on every page', () => {
    expect(
      isFieldHidden(
        landingField(SHOW_SECTION_NAVIGATION_FIELD),
        mockFieldScope(),
      ),
    ).toBe(false);
  });

  it.each(TEMPLATED_PAGE_TYPES)(
    "accepts a module of its template's types on a %s page of its own",
    (type) => {
      expect(
        problemCodesAt(validateOwnModule(type, MOCK_ACCEPTED_TYPE), [
          MODULES_FIELD,
          { _key: MOCK_MODULE_KEY },
        ]),
      ).toStrictEqual([]);
    },
  );

  it.each(TEMPLATED_PAGE_TYPES)(
    "reports a module type its template does not accept on a %s page's own member",
    (type) => {
      expect(
        problemCodesAt(validateOwnModule(type, MOCK_REJECTED_TYPE), [
          MODULES_FIELD,
          { _key: MOCK_MODULE_KEY },
        ]),
      ).toStrictEqual([CONTENT_RULE.MEMBER_TYPE_DECLARED]);
    },
  );

  it("reports a page's own module outside the plan as a template's is reported", () => {
    expect(
      validateOwnModule('page_landing', MOCK_GROWTH_TYPE).filter(
        ({ code }) => code === CONTENT_RULE.MODULES_ENTITLED,
      ),
    ).toStrictEqual([
      {
        path: [MODULES_FIELD, { _key: MOCK_MODULE_KEY }],
        level: RULE_LEVEL.WARNING,
        code: CONTENT_RULE.MODULES_ENTITLED,
        params: { modulePack: MODULE_PACK.GROWTH },
      },
    ]);
  });

  it.each([
    { case: 'with a post template', template: { _ref: MOCK_MODULE_KEY } },
    { case: 'without a template', template: undefined },
  ])('reports nothing on the template of a post $case', ({ template }) => {
    expect(
      problemCodesAt(
        validateContentDocument(
          { _type: POST_PAGE_TYPE, [TEMPLATE_FIELD]: template },
          mockContentModelContext(),
        ),
        [TEMPLATE_FIELD],
      ),
    ).toStrictEqual([]);
  });
});

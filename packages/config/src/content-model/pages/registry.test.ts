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
  POST_PAGE_TYPE,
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

  it('gives only the post a list of sections of its own', () => {
    expect(
      pageContentTypes
        .filter((type) => findField(type, MODULES_FIELD))
        .map(({ name }) => name),
    ).toStrictEqual([POST_PAGE_TYPE]);
  });

  it('gives the post no template', () => {
    const post = pageContentTypes.find(({ name }) => name === POST_PAGE_TYPE);

    expect(post && findField(post, TEMPLATE_FIELD)).toBeUndefined();
  });

  it.each(TEMPLATED_PAGE_TYPES)(
    'refuses a %s page without a template',
    (type) => {
      expect(
        problemCodesAt(
          validateContentDocument({ _type: type }, mockContentModelContext()),
          [TEMPLATE_FIELD],
        ),
      ).toContain(CONTENT_RULE.REQUIRED);
    },
  );

  it.each(['module_postRelated', MOCK_ACCEPTED_TYPE])(
    'accepts a %s module on a post',
    (moduleType) => {
      expect(
        problemCodesAt(validateOwnModule(POST_PAGE_TYPE, moduleType), [
          MODULES_FIELD,
          { _key: MOCK_MODULE_KEY },
        ]),
      ).toStrictEqual([]);
    },
  );

  it('reports a module type a post does not accept', () => {
    expect(
      problemCodesAt(validateOwnModule(POST_PAGE_TYPE, MOCK_REJECTED_TYPE), [
        MODULES_FIELD,
        { _key: MOCK_MODULE_KEY },
      ]),
    ).toStrictEqual([CONTENT_RULE.MEMBER_TYPE_DECLARED]);
  });

  it('reports a post module outside the plan', () => {
    expect(
      validateOwnModule(POST_PAGE_TYPE, MOCK_GROWTH_TYPE).filter(
        ({ code }) => code === CONTENT_RULE.MODULES_ENTITLED,
      ),
    ).toHaveLength(1);
  });
});

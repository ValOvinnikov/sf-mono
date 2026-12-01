import {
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
import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';
import {
  listStarterAndQaFixtureSets,
  findFixtureProblems,
} from '@shinefold/config/testing/content-model/starter-fixture-documents';

import {
  CONTENT_TYPE_KIND,
  TRANSLATED_PAGES,
} from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';

import { pageContentTypes } from './registry';

const PAGE_TYPE_NAMES = pageContentTypes.map(({ name }) => name);

const findField = (
  type: TContentType,
  name: string,
): TMaybeUndefined<TNamedField> =>
  type.kind === CONTENT_TYPE_KIND.RICH_TEXT
    ? undefined
    : type.fields.find((field) => field.name === name);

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

  it.each(TRANSLATED_PAGES)(
    'gives $type the document kind the desk gives it',
    ({ type, kind }) => {
      expect(pageContentTypes.find(({ name }) => name === type)).toMatchObject({
        documentKind: kind,
      });
    },
  );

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

  it.each(listStarterAndQaFixtureSets())(
    'accepts every page of the $name fixture in $locale',
    (set) => {
      expect(findFixtureProblems(set, PAGE_TYPE_NAMES)).toStrictEqual([]);
    },
  );
});

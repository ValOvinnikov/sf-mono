import {
  listStarterAndQaFixtureSets,
  findFixtureProblems,
} from '@shinefold/config/testing/content-model/starter-fixture-documents';

import { DOCUMENT_KIND } from '@shinefold/config/constants';

import { templateContentTypes } from './registry';

const TEMPLATE_TYPE_NAMES = templateContentTypes.map(({ name }) => name);

describe('templateContentTypes', () => {
  it('describes each template as shared by every language', () => {
    expect(
      templateContentTypes.map((type) =>
        'documentKind' in type ? type.documentKind : undefined,
      ),
    ).toStrictEqual(templateContentTypes.map(() => DOCUMENT_KIND.SHARED));
  });

  it.each(listStarterAndQaFixtureSets())(
    'accepts every template of the $name fixture in $locale',
    (set) => {
      expect(findFixtureProblems(set, TEMPLATE_TYPE_NAMES)).toStrictEqual([]);
    },
  );
});

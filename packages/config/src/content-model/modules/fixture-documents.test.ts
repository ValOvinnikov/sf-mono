import { mockFixtureDocumentCases } from '@shinefold/config/testing/content-model/fixture-documents';

import {
  type TContentType,
  validateContentDocument,
} from '@shinefold/config/content-model';

import { explainerModuleContentTypes } from './explainers/registry';
import { heroModuleContentTypes } from './heroes/registry';

const FIXTURE_CASES = mockFixtureDocumentCases();

const MODULE_FAMILIES = [
  { family: 'hero', types: heroModuleContentTypes },
  { family: 'explainer', types: explainerModuleContentTypes },
];

const toNames = (types: readonly TContentType[]) =>
  new Set(types.map(({ name }) => name));

describe.each(MODULE_FAMILIES)('the $family modules', ({ types }) => {
  const names = toNames(types);

  it.each(FIXTURE_CASES)(
    'pass every document of $case with no problems',
    ({ documents, context }) => {
      expect(
        documents
          .filter(({ _type }) => names.has(_type))
          .flatMap((document) => validateContentDocument(document, context)),
      ).toEqual([]);
    },
  );

  it('each have a fixture document to check', () => {
    const fixtureTypes = new Set(
      FIXTURE_CASES.flatMap(({ documents }) =>
        documents.map(({ _type }) => _type),
      ),
    );

    expect([...names].filter((name) => !fixtureTypes.has(name))).toEqual([]);
  });
});

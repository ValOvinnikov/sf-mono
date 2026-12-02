import { faker } from '@faker-js/faker';
import { documentContentTypes } from '@shinefold/config/content-model/documents/registry';
import { mockContentModelContext } from '@shinefold/config/testing/content-model/content-model-context';
import { mockFixtureDocumentCases } from '@shinefold/config/testing/content-model/fixture-documents';
import { mockUnseededLibraryDocuments } from '@shinefold/config/testing/content-model/unseeded-library-documents';

import {
  type TContentType,
  validateContentDocument,
} from '@shinefold/config/content-model';

import { conversionModuleContentTypes } from './conversion/registry';
import { explainerModuleContentTypes } from './explainers/registry';
import { heroModuleContentTypes } from './heroes/registry';
import { postModuleContentTypes } from './posts/registry';
import { proofModuleContentTypes } from './proof/registry';

faker.seed(8374);

const FIXTURE_CASES = [
  ...mockFixtureDocumentCases(),
  {
    case: 'the library documents no starter content seeds',
    documents: mockUnseededLibraryDocuments(),
    context: mockContentModelContext(),
  },
];

const CONTENT_FAMILIES = [
  { family: 'hero modules', types: heroModuleContentTypes },
  { family: 'explainer modules', types: explainerModuleContentTypes },
  { family: 'proof modules', types: proofModuleContentTypes },
  { family: 'conversion modules', types: conversionModuleContentTypes },
  { family: 'post modules', types: postModuleContentTypes },
  { family: 'settings and library documents', types: documentContentTypes },
];

const toNames = (types: readonly TContentType[]) =>
  new Set(types.map(({ name }) => name));

describe.each(CONTENT_FAMILIES)('the $family', ({ types }) => {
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

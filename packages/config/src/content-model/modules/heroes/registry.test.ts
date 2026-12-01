import { validateContentDocument } from '@shinefold/config/content-model/validate';
import { mockContentModelContext } from '@shinefold/config/testing/content-model/content-model-context';
import { fixtureDocumentCasesOf } from '@shinefold/config/testing/content-model/fixture-documents';

import { heroModuleContentTypes } from './registry';

describe('heroModuleContentTypes', () => {
  it.each(fixtureDocumentCasesOf(heroModuleContentTypes))(
    'accepts the fixture document $case',
    ({ document, defaultLanguage }) => {
      expect(
        validateContentDocument(
          document,
          mockContentModelContext({ defaultLanguage }),
        ),
      ).toEqual([]);
    },
  );
});

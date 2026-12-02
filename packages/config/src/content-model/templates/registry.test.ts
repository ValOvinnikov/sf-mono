import { DOCUMENT_KIND } from '@shinefold/config/constants';

import { templateContentTypes } from './registry';

describe('templateContentTypes', () => {
  it('describes each template as shared by every language', () => {
    expect(
      templateContentTypes.map((type) =>
        'documentKind' in type ? type.documentKind : undefined,
      ),
    ).toStrictEqual(templateContentTypes.map(() => DOCUMENT_KIND.SHARED));
  });
});

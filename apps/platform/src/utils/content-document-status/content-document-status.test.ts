import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';

import { contentDocumentStatus } from './content-document-status';

describe(contentDocumentStatus, () => {
  it.each([
    {
      hasDraft: true,
      hasPublished: false,
      expected: CONTENT_DOCUMENT_STATUS.DRAFT,
    },
    {
      hasDraft: false,
      hasPublished: true,
      expected: CONTENT_DOCUMENT_STATUS.PUBLISHED,
    },
    {
      hasDraft: true,
      hasPublished: true,
      expected: CONTENT_DOCUMENT_STATUS.CHANGED,
    },
  ])(
    'reads draft $hasDraft and published $hasPublished as $expected',
    ({ expected, ...copies }) => {
      expect(contentDocumentStatus(copies)).toBe(expected);
    },
  );
});

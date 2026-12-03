import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import {
  MOCK_BEFORE_SCHEDULED_AT,
  MOCK_SCHEDULED_AT,
} from '@platform/testing/content-editor/fixtures';

import { contentDocumentStatus } from './content-document-status';

const MOCK_EARLIER = new Date('2026-12-01T09:00:00.000Z');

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

  it.each([
    {
      hasDraft: false,
      publishedAt: MOCK_SCHEDULED_AT,
      expected: CONTENT_DOCUMENT_STATUS.SCHEDULED,
    },
    {
      hasDraft: false,
      publishedAt: MOCK_EARLIER,
      expected: CONTENT_DOCUMENT_STATUS.PUBLISHED,
    },
    {
      hasDraft: true,
      publishedAt: MOCK_SCHEDULED_AT,
      expected: CONTENT_DOCUMENT_STATUS.CHANGED,
    },
  ])(
    'reads a published copy dated $publishedAt with draft $hasDraft as $expected',
    ({ expected, ...copies }) => {
      expect(
        contentDocumentStatus(
          { ...copies, hasPublished: true },
          MOCK_BEFORE_SCHEDULED_AT,
        ),
      ).toBe(expected);
    },
  );
});

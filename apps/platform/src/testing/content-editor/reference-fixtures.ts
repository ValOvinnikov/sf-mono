import type { TContentReferences } from '@platform/components/features/content-editor/content-document-form';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import type { TReferenceCandidate } from '@platform/utils/reference-candidate/reference-candidate';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

const referenceFixtureFaker = createMockFaker(8425);

export const mockContentReferences = (
  documents: TContentReferences['documents'] = {},
): TContentReferences => ({ tenantId: MOCK_TENANT_ID, documents });

export const mockReferenceCandidate = (
  overrides: Partial<TReferenceCandidate> = {},
): TReferenceCandidate => ({
  id: referenceFixtureFaker.string.uuid(),
  type: 'page_landing',
  title: referenceFixtureFaker.lorem.words(2),
  status: CONTENT_DOCUMENT_STATUS.PUBLISHED,
  address: undefined,
  ...overrides,
});

import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_EDITOR_LOG,
} from '@platform/constants/content-editor';
import { CONTENT_LIST_VALUE } from '@platform/constants/content-type-values';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { listContentRows } from '@platform/server/content-editor/list-content-rows';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_LINK_TITLE,
} from '@platform/testing/content-editor/fixtures';
import { mockContentListRow } from '@platform/testing/content-editor/list-fixtures';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import { mockTenant } from '@platform/testing/tenants/mock-tenant';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/tenant-identity';
import { logger } from '@platform/utils/logger/logger';
import { POST_PAGE_TYPE, REFERENCE_FILTER } from '@shinefold/config/constants';
import { routes } from '@shinefold/config/routes';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { listReferenceCandidatesAction } from './list-reference-candidates-action';

vi.mock('@platform/server/auth/require-content-editor', () => ({
  requireContentEditor: vi.fn(),
}));
vi.mock('@platform/server/content-editor/list-content-rows', () => ({
  listContentRows: vi.fn(),
}));
vi.mock('@platform/utils/logger/logger');

const candidatesFaker = createMockFaker(8422);

const MOCK_POST_ID = candidatesFaker.string.uuid();
const MOCK_DRAFT_POST_ID = candidatesFaker.string.uuid();
const MOCK_POST_SLUG = candidatesFaker.lorem.slug();
const MOCK_ERROR = new Error(candidatesFaker.lorem.sentence());
const MOCK_INPUT = {
  tenantId: MOCK_TENANT_ID,
  documentId: MOCK_CONTENT_DOCUMENT_ID,
  types: [POST_PAGE_TYPE],
  filter: REFERENCE_FILTER.PUBLISHED_POST,
};

beforeEach(() => {
  vi.mocked(requireContentEditor).mockResolvedValue(
    mockMembershipContext(mockTenant()),
  );
});

describe(listReferenceCandidatesAction, () => {
  it('offers the tenant’s matching documents with their title, status and address', async () => {
    vi.mocked(listContentRows).mockResolvedValueOnce([
      mockContentListRow({
        id: MOCK_POST_ID,
        type: POST_PAGE_TYPE,
        hasPublished: true,
        values: { [CONTENT_LIST_VALUE.SLUG]: MOCK_POST_SLUG },
      }),
      mockContentListRow({ id: MOCK_DRAFT_POST_ID, type: POST_PAGE_TYPE }),
    ]);

    const result = await listReferenceCandidatesAction(MOCK_INPUT);

    expect(listContentRows).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      [POST_PAGE_TYPE],
      expect.objectContaining({ [POST_PAGE_TYPE]: expect.any(Object) }),
    );
    expect(result).toEqual({
      isLoaded: true,
      candidates: [
        {
          id: MOCK_POST_ID,
          type: POST_PAGE_TYPE,
          title: MOCK_LINK_TITLE,
          status: CONTENT_DOCUMENT_STATUS.CHANGED,
          address: routes.post(MOCK_POST_SLUG),
        },
      ],
    });
  });

  it('reads nothing for malformed input', async () => {
    const result = await listReferenceCandidatesAction({
      ...MOCK_INPUT,
      types: [],
    });

    expect(result).toEqual({ isLoaded: false });
    expect(requireContentEditor).not.toHaveBeenCalled();
  });

  it('logs a failed read and reports nothing loaded', async () => {
    vi.mocked(listContentRows).mockRejectedValueOnce(MOCK_ERROR);

    const result = await listReferenceCandidatesAction(MOCK_INPUT);
    const events = vi.mocked(logger.error).mock.calls.map(([event]) => event);

    expect(result).toEqual({ isLoaded: false });
    expect(events).toEqual([CONTENT_EDITOR_LOG.REFERENCE_CANDIDATES_FAILED]);
  });
});

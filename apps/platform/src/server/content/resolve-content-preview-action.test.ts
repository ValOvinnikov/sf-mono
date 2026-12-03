import { DRAFT_PREVIEW_REFUSAL } from '@platform/constants/draft-preview';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { resolveDraftPreview } from '@platform/server/draft-preview/resolve-draft-preview';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { mockReadyDraftPreview } from '@platform/testing/draft-preview/fixtures';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import { mockTenant } from '@platform/testing/tenants/mock-tenant';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/tenant-identity';

import { resolveContentPreviewAction } from './resolve-content-preview-action';

vi.mock('@platform/server/auth/require-content-editor', () => ({
  requireContentEditor: vi.fn(),
}));
vi.mock('@platform/server/draft-preview/resolve-draft-preview', () => ({
  resolveDraftPreview: vi.fn(),
}));

const MOCK_TENANT = mockTenant();
const MOCK_PREVIEW = mockReadyDraftPreview();
const MOCK_INPUT = {
  tenantId: MOCK_TENANT_ID,
  documentId: MOCK_CONTENT_DOCUMENT_ID,
};

beforeEach(() => {
  vi.mocked(requireContentEditor).mockResolvedValue(
    mockMembershipContext(MOCK_TENANT),
  );
  vi.mocked(resolveDraftPreview).mockResolvedValue(MOCK_PREVIEW);
});

describe(resolveContentPreviewAction, () => {
  it('signs a fresh frame address for the page once the caller may edit content', async () => {
    const result = await resolveContentPreviewAction(MOCK_INPUT);

    expect(requireContentEditor).toHaveBeenCalledWith(MOCK_TENANT_ID);
    expect(resolveDraftPreview).toHaveBeenCalledWith(
      MOCK_TENANT,
      MOCK_CONTENT_DOCUMENT_ID,
    );
    expect(result).toEqual(MOCK_PREVIEW);
  });

  it('passes on a refusal for a page that cannot be previewed', async () => {
    const refusal = {
      isReady: false,
      refusal: DRAFT_PREVIEW_REFUSAL.LANGUAGE_OFF,
    } as const;
    vi.mocked(resolveDraftPreview).mockResolvedValueOnce(refusal);

    const result = await resolveContentPreviewAction(MOCK_INPUT);

    expect(result).toEqual(refusal);
  });

  it('refuses malformed input without checking access', async () => {
    const result = await resolveContentPreviewAction({
      ...MOCK_INPUT,
      documentId: '',
    });

    expect(result).toEqual({
      isReady: false,
      refusal: DRAFT_PREVIEW_REFUSAL.NOT_FOUND,
    });
    expect(requireContentEditor).not.toHaveBeenCalled();
  });
});

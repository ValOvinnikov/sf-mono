import { DRAFT_PREVIEW_REFUSAL } from '@platform/constants/draft-preview';
import { resolveContentPreviewAction } from '@platform/server/content/resolve-content-preview-action';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import {
  act,
  renderHookWithIntl,
  waitFor,
} from '@platform/testing/custom-render';
import { mockReadyDraftPreview } from '@platform/testing/draft-preview/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/tenant-identity';

import { useContentPreview } from './use-content-preview';

vi.mock('@platform/server/content/resolve-content-preview-action', () => ({
  resolveContentPreviewAction: vi.fn(),
}));

const MOCK_PREVIEW = mockReadyDraftPreview();
const MOCK_UNAVAILABLE = {
  isReady: false,
  refusal: DRAFT_PREVIEW_REFUSAL.UNAVAILABLE,
} as const;
const MOCK_NOT_FOUND = {
  isReady: false,
  refusal: DRAFT_PREVIEW_REFUSAL.NOT_FOUND,
} as const;

const renderPreview = () =>
  renderHookWithIntl(() =>
    useContentPreview(MOCK_TENANT_ID, MOCK_CONTENT_DOCUMENT_ID),
  );

describe(useContentPreview, () => {
  beforeEach(() => {
    vi.mocked(resolveContentPreviewAction).mockResolvedValue(MOCK_PREVIEW);
  });

  it('treats a preview that fails to resolve as unavailable', async () => {
    vi.mocked(resolveContentPreviewAction).mockRejectedValueOnce(new Error());
    const { result } = renderPreview();

    await waitFor(() => {
      expect(result.current.preview).toEqual(MOCK_UNAVAILABLE);
    });
  });

  describe('once a preview is framed', () => {
    let result: ReturnType<typeof renderPreview>['result'];

    beforeEach(async () => {
      ({ result } = renderPreview());
      await waitFor(() => {
        expect(result.current.preview).toEqual(MOCK_PREVIEW);
      });
    });

    it('hands a refresh the freshly signed address', async () => {
      const fresh = mockReadyDraftPreview();
      vi.mocked(resolveContentPreviewAction).mockResolvedValueOnce(fresh);

      const frameUrl = await act(() => result.current.fetchFrameUrl());

      expect(frameUrl).toBe(fresh.frameUrl);
      expect(result.current.preview).toEqual(MOCK_PREVIEW);
    });

    it.each([
      ['cannot be prepared', () => Promise.resolve(MOCK_UNAVAILABLE)],
      ['fails', () => Promise.reject(new Error())],
    ])('keeps the framed draft when a refresh %s', async (_label, resolve) => {
      vi.mocked(resolveContentPreviewAction).mockImplementationOnce(resolve);

      const frameUrl = await act(() => result.current.fetchFrameUrl());

      expect(frameUrl).toBeUndefined();
      expect(result.current.preview).toEqual(MOCK_PREVIEW);
    });

    it('shows the refusal when the page can no longer be previewed', async () => {
      vi.mocked(resolveContentPreviewAction).mockResolvedValueOnce(
        MOCK_NOT_FOUND,
      );

      await act(() => result.current.fetchFrameUrl());

      expect(result.current.preview).toEqual(MOCK_NOT_FOUND);
    });
  });
});

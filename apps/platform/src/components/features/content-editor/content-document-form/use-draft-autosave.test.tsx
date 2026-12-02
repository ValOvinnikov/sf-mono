import { CONTENT_DRAFT_SAVE_DELAY_MS } from '@platform/constants/content-draft-save';
import {
  MOCK_CONTENT_REVISION,
  MOCK_PERSON_NAME,
  mockLinkDocument,
  mockSaveContentDraft,
} from '@platform/testing/content-editor/fixtures';
import { act, renderHook } from '@platform/testing/custom-render';

import { useDraftAutosave } from './use-draft-autosave';

describe(useDraftAutosave, () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('never saves a change while saving is off', async () => {
    const saveDraft = mockSaveContentDraft();
    const initialProps = {
      document: mockLinkDocument(),
      revision: MOCK_CONTENT_REVISION,
      saveDraft,
      isEnabled: false,
    };
    const { result, rerender } = renderHook(useDraftAutosave, {
      initialProps,
    });

    rerender({
      ...initialProps,
      document: mockLinkDocument({ title: MOCK_PERSON_NAME }),
    });
    act(() => result.current.noteChange());
    await act(() => vi.advanceTimersByTimeAsync(CONTENT_DRAFT_SAVE_DELAY_MS));

    expect(saveDraft).not.toHaveBeenCalled();
  });
});

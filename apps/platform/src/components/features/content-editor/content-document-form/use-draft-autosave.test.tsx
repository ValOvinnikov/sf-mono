import {
  CONTENT_DRAFT_SAVE_DELAY_MS,
  CONTENT_DRAFT_SAVE_REFUSAL,
} from '@platform/constants/content-draft-save';
import {
  MOCK_CONTENT_REVISION,
  MOCK_LINK_TITLE,
  MOCK_PERSON_NAME,
  mockLinkDocument,
  mockSaveContentDraft,
} from '@platform/testing/content-editor/fixtures';
import { act, renderHook } from '@platform/testing/custom-render';
import { ACTION_OUTCOME } from '@shinefold/config';
import type { TContentDocument } from '@shinefold/config/types';

import { useDraftAutosave } from './use-draft-autosave';

describe(useDraftAutosave, () => {
  let saveDraft: ReturnType<typeof mockSaveContentDraft>;

  const setup = (isEnabled: boolean) => {
    const initialProps = {
      document: mockLinkDocument(),
      revision: MOCK_CONTENT_REVISION,
      saveDraft,
      isEnabled,
    };
    const { result, rerender } = renderHook(useDraftAutosave, {
      initialProps,
    });

    return async (document: TContentDocument) => {
      rerender({ ...initialProps, document });
      act(() => result.current.noteChange());
      await act(() => vi.advanceTimersByTimeAsync(CONTENT_DRAFT_SAVE_DELAY_MS));
    };
  };

  beforeEach(() => {
    vi.useFakeTimers();
    saveDraft = mockSaveContentDraft();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('never saves a change while saving is off', async () => {
    const edit = setup(false);

    await edit(mockLinkDocument({ title: MOCK_PERSON_NAME }));

    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('never saves a later change once the draft changed elsewhere', async () => {
    saveDraft.mockResolvedValueOnce({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DRAFT_SAVE_REFUSAL.CHANGED_ELSEWHERE,
    });
    const edit = setup(true);
    await edit(mockLinkDocument({ title: MOCK_PERSON_NAME }));

    await edit(mockLinkDocument({ title: MOCK_LINK_TITLE }));

    expect(saveDraft).toHaveBeenCalledTimes(1);
  });
});

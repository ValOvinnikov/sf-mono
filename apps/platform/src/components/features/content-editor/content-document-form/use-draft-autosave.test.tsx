import {
  CONTENT_DRAFT_RETRY_DELAYS_MS,
  CONTENT_DRAFT_SAVE_DELAY_MS,
} from '@platform/constants/content-draft-save';
import { mockSaveContentDraft } from '@platform/testing/content-editor/action-fixtures';
import {
  MOCK_EDITED_LINK_DOCUMENT,
  mockChangedElsewhere,
} from '@platform/testing/content-editor/editor-view-fixtures';
import {
  MOCK_CONTENT_REVISION,
  MOCK_LINK_TITLE,
  MOCK_NEXT_CONTENT_REVISION,
  MOCK_PERSON_NAME,
  mockLinkDocument,
} from '@platform/testing/content-editor/fixtures';
import { act, renderHook } from '@platform/testing/custom-render';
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

    const change = (document: TContentDocument) => {
      rerender({ ...initialProps, document });
      act(() => result.current.noteChange());
    };

    return {
      result,
      change,
      edit: async (document: TContentDocument) => {
        change(document);
        await waitOutSaveDelay();
      },
    };
  };

  const waitOutSaveDelay = () =>
    act(() => vi.advanceTimersByTimeAsync(CONTENT_DRAFT_SAVE_DELAY_MS));

  beforeEach(() => {
    vi.useFakeTimers();
    saveDraft = mockSaveContentDraft();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('never saves a change while saving is off', async () => {
    const { edit } = setup(false);

    await edit(mockLinkDocument({ title: MOCK_PERSON_NAME }));

    expect(saveDraft).not.toHaveBeenCalled();
  });

  describe('once a save was refused because the draft changed elsewhere', () => {
    let edit: (document: TContentDocument) => Promise<void>;

    beforeEach(async () => {
      saveDraft.mockResolvedValueOnce(mockChangedElsewhere());
      ({ edit } = setup(true));
      await edit(mockLinkDocument({ title: MOCK_PERSON_NAME }));
    });

    it('never retries it', async () => {
      for (const delay of CONTENT_DRAFT_RETRY_DELAYS_MS) {
        await act(() => vi.advanceTimersByTimeAsync(delay));
      }

      expect(saveDraft).toHaveBeenCalledTimes(1);
    });

    it('never saves a later change', async () => {
      await edit(mockLinkDocument({ title: MOCK_LINK_TITLE }));

      expect(saveDraft).toHaveBeenCalledTimes(1);
    });
  });

  describe('running an action in place of a pending save', () => {
    const run = vi.fn(async (atRevision: number) => atRevision);
    let draftSave: { current: ReturnType<typeof useDraftAutosave> };

    beforeEach(async () => {
      const { result, change } = setup(true);
      draftSave = result;
      change(MOCK_EDITED_LINK_DOCUMENT);
      await act(() => result.current.runInsteadOfSave(run));
    });

    it('cancels the save and runs at the revision it read', async () => {
      await waitOutSaveDelay();

      expect(run).toHaveBeenCalledExactlyOnceWith(MOCK_CONTENT_REVISION);
      expect(saveDraft).not.toHaveBeenCalled();
    });

    it('saves the cancelled edit once saving resumes', async () => {
      act(() => draftSave.current.resumeSaving());
      await waitOutSaveDelay();

      expect(saveDraft).toHaveBeenCalledExactlyOnceWith({
        document: MOCK_EDITED_LINK_DOCUMENT,
        revision: MOCK_CONTENT_REVISION,
      });
    });

    it('saves it at a revision the action returned', async () => {
      act(() => {
        draftSave.current.adoptRevision(MOCK_NEXT_CONTENT_REVISION);
        draftSave.current.resumeSaving();
      });
      await waitOutSaveDelay();

      expect(saveDraft).toHaveBeenCalledExactlyOnceWith({
        document: MOCK_EDITED_LINK_DOCUMENT,
        revision: MOCK_NEXT_CONTENT_REVISION,
      });
    });
  });
});

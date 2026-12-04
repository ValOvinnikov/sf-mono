import { CONTENT_DRAFT_SAVE_STATE } from '@platform/constants/content-draft-save';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { combineDraftSaves, type TGroupedDraftSave } from './draft-save-group';

const groupFaker = createMockFaker(8481);
const EARLIER = groupFaker.date.past();
const LATER = groupFaker.date.soon({ refDate: EARLIER });

const mockGroupedSave = (
  overrides: Partial<TGroupedDraftSave> = {},
): TGroupedDraftSave => ({
  state: CONTENT_DRAFT_SAVE_STATE.SAVED,
  savedAt: undefined,
  changeCount: 0,
  isStuck: false,
  saveNow: vi.fn(async () => true),
  ...overrides,
});

describe(combineDraftSaves, () => {
  it.each([
    [
      CONTENT_DRAFT_SAVE_STATE.SAVING,
      [CONTENT_DRAFT_SAVE_STATE.FAILED, CONTENT_DRAFT_SAVE_STATE.SAVING],
    ],
    [
      CONTENT_DRAFT_SAVE_STATE.FAILED,
      [CONTENT_DRAFT_SAVE_STATE.UNSAVED, CONTENT_DRAFT_SAVE_STATE.FAILED],
    ],
    [
      CONTENT_DRAFT_SAVE_STATE.UNSAVED,
      [CONTENT_DRAFT_SAVE_STATE.SAVED, CONTENT_DRAFT_SAVE_STATE.UNSAVED],
    ],
    [
      CONTENT_DRAFT_SAVE_STATE.SAVED,
      [CONTENT_DRAFT_SAVE_STATE.SAVED, CONTENT_DRAFT_SAVE_STATE.SAVED],
    ],
  ])('reads as %s when its documents are %j', (expected, states) => {
    const combined = combineDraftSaves(
      states.map((state) => mockGroupedSave({ state })),
    );

    expect(combined.state).toBe(expected);
  });

  it('keeps the latest save time, every change and any stuck save', () => {
    const combined = combineDraftSaves([
      mockGroupedSave({ savedAt: LATER, changeCount: 2 }),
      mockGroupedSave({ savedAt: EARLIER, changeCount: 1, isStuck: true }),
      mockGroupedSave(),
    ]);

    expect(combined.savedAt).toBe(LATER);
    expect(combined.changeCount).toBe(3);
    expect(combined.isStuck).toBe(true);
  });

  it('saves every document and succeeds only when all of them do', async () => {
    const saves = [
      mockGroupedSave(),
      mockGroupedSave({ saveNow: vi.fn(async () => false) }),
    ];

    const isSaved = await combineDraftSaves(saves).saveNow();

    saves.forEach(({ saveNow }) => expect(saveNow).toHaveBeenCalledOnce());
    expect(isSaved).toBe(false);
  });
});

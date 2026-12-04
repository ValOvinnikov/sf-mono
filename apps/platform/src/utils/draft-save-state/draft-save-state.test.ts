import { CONTENT_DRAFT_SAVE_STATE } from '@platform/constants/content-draft-save';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { draftSaveState } from './draft-save-state';

const MOCK_SETTLED = {
  isSaving: false,
  changedElsewhere: undefined,
  failures: 0,
  isSaved: true,
};
const MOCK_CHANGED_ELSEWHERE = {
  name: createMockFaker(8451).person.fullName(),
};

describe(draftSaveState, () => {
  it.each([
    [
      'saving',
      { isSaving: true, failures: 1 },
      CONTENT_DRAFT_SAVE_STATE.SAVING,
    ],
    [
      'changed elsewhere',
      { changedElsewhere: MOCK_CHANGED_ELSEWHERE, failures: 1 },
      CONTENT_DRAFT_SAVE_STATE.UNSAVED,
    ],
    ['failing', { failures: 1 }, CONTENT_DRAFT_SAVE_STATE.FAILED],
    ['saved', {}, CONTENT_DRAFT_SAVE_STATE.SAVED],
    ['not yet saved', { isSaved: false }, CONTENT_DRAFT_SAVE_STATE.UNSAVED],
  ])('reads a %s draft as %s', (_, overrides, state) => {
    expect(draftSaveState({ ...MOCK_SETTLED, ...overrides })).toBe(state);
  });
});

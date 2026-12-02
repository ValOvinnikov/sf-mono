import { createMockFaker } from '@shinefold/db/testing/mock-faker';

const trashExpiryFaker = createMockFaker(84061);

export const MOCK_TRASH_CUTOFF = trashExpiryFaker.date.past();
export const MOCK_TRASHED_BEFORE_CUTOFF = trashExpiryFaker.date.past({
  refDate: MOCK_TRASH_CUTOFF,
});
export const MOCK_TRASHED_AFTER_CUTOFF = trashExpiryFaker.date.soon({
  refDate: MOCK_TRASH_CUTOFF,
});

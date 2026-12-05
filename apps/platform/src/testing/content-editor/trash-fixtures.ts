import {
  CONTENT_TRASH_ITEM_KIND,
  CONTENT_TRASH_REFUSAL,
  CONTENT_TRASH_WARNING_DAYS,
} from '@platform/constants/content-trash';
import type {
  TContentTrashResult,
  TPlainTrashRefusal,
} from '@platform/server/content/content-trash-access';
import type { TContentTrashRow } from '@platform/server/content-editor/load-content-trash';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_LINK_TITLE,
} from '@platform/testing/content-editor/fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';
import { CONTENT_TRASH_KEPT_DAYS } from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

const trashFaker = createMockFaker(8418);

const MOCK_TRASH_KIND = trashFaker.lorem.word();
export const MOCK_TRASH_DELETED_BY = trashFaker.person.fullName();
const MOCK_TRASH_DELETED_AT = trashFaker.date.past();
export const MOCK_TRASH_DAYS_LEFT = trashFaker.number.int({
  min: CONTENT_TRASH_WARNING_DAYS + 1,
  max: CONTENT_TRASH_KEPT_DAYS - 1,
});

export const MOCK_TRASH_SUCCESS: TContentTrashResult = {
  outcome: ACTION_OUTCOME.SUCCESS,
};

export const MOCK_TRASH_SERVER_ERROR: TContentTrashResult = {
  outcome: ACTION_OUTCOME.SERVER_ERROR,
};

export const mockTrashRefusal = (
  reason: TPlainTrashRefusal,
): TContentTrashResult => ({ outcome: ACTION_OUTCOME.REFUSED, reason });

export const MOCK_TRASH_NOT_FOUND = mockTrashRefusal(
  CONTENT_TRASH_REFUSAL.NOT_FOUND,
);

export const mockContentTrashRow = (
  overrides: Partial<TContentTrashRow> = {},
): TContentTrashRow => ({
  id: MOCK_CONTENT_DOCUMENT_ID,
  itemKind: CONTENT_TRASH_ITEM_KIND.DOCUMENT,
  title: MOCK_LINK_TITLE,
  kind: MOCK_TRASH_KIND,
  sizeBytes: undefined,
  deletedAt: MOCK_TRASH_DELETED_AT,
  deletedByName: MOCK_TRASH_DELETED_BY,
  daysLeft: MOCK_TRASH_DAYS_LEFT,
  ...overrides,
});

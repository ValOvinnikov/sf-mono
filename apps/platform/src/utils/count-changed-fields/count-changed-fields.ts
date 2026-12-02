import type { TContentDocument } from '@shinefold/config/types';
import { isDeepEqual, keys, unique } from 'remeda';

export const countChangedFields = (
  before: TContentDocument,
  after: TContentDocument,
): number =>
  unique([...keys(before), ...keys(after)]).filter(
    (field) => !isDeepEqual(before[field], after[field]),
  ).length;

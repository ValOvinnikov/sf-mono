import {
  readMembers,
  reportWhen,
  type TRuleCheck,
} from '@shinefold/config/content-model/format';

import {
  TIMELINE_HORIZONTAL_ITEM_CAP,
  TIMELINE_ORIENTATION,
} from '@shinefold/config/constants';

export const checkTimelineHorizontalItemCap: TRuleCheck = ({
  value,
  document: { orientation },
}) =>
  reportWhen(
    orientation === TIMELINE_ORIENTATION.HORIZONTAL &&
      readMembers(value).length > TIMELINE_HORIZONTAL_ITEM_CAP,
    { limit: TIMELINE_HORIZONTAL_ITEM_CAP },
  );

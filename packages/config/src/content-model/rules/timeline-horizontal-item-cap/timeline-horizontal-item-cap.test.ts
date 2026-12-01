import { mockRuleScope } from '@shinefold/config/testing/content-model/content-value';

import {
  TIMELINE_HORIZONTAL_ITEM_CAP,
  TIMELINE_ORIENTATION,
} from '@shinefold/config/constants';

import { checkTimelineHorizontalItemCap } from './timeline-horizontal-item-cap';

const toItems = (count: number) => Array.from({ length: count }, () => ({}));

describe(checkTimelineHorizontalItemCap, () => {
  it('reports a horizontal timeline over the cap', () => {
    expect(
      checkTimelineHorizontalItemCap(
        mockRuleScope({
          value: toItems(TIMELINE_HORIZONTAL_ITEM_CAP + 1),
          document: { orientation: TIMELINE_ORIENTATION.HORIZONTAL },
        }),
      ),
    ).toEqual([{ params: { limit: TIMELINE_HORIZONTAL_ITEM_CAP } }]);
  });

  it.each([
    {
      case: 'a horizontal timeline at the cap',
      orientation: TIMELINE_ORIENTATION.HORIZONTAL,
      count: TIMELINE_HORIZONTAL_ITEM_CAP,
    },
    {
      case: 'a vertical timeline over the cap',
      orientation: TIMELINE_ORIENTATION.VERTICAL,
      count: TIMELINE_HORIZONTAL_ITEM_CAP + 1,
    },
  ])('passes $case', ({ orientation, count }) => {
    expect(
      checkTimelineHorizontalItemCap(
        mockRuleScope({ value: toItems(count), document: { orientation } }),
      ),
    ).toEqual([]);
  });
});

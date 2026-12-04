import {
  BRAND_VARIANT,
  CONTENT_ALIGNMENT,
  TIMELINE_MARKER_STYLE,
  TIMELINE_ORIENTATION,
} from '@shinefold/config';
import type { TRawTimelineModule } from '@shinefold/service/features/modules/timeline/adaptor/transformer';
import { mockRawModuleHeadingBlock } from '@shinefold/service/testing/shared/localized';
import { mockRawParagraphTextBlock } from '@shinefold/service/testing/shared/paragraph-text-block';

type TRawTimelineItem = NonNullable<TRawTimelineModule['items']>[number];
type TRawTimelineItemBody = NonNullable<TRawTimelineItem['body']>[number];

export const MOCK_TIMELINE_MODULE_ID = 'timeline-1';

export function mockRawTimelineItem(
  overrides: Partial<TRawTimelineItem> = {},
): TRawTimelineItem {
  return {
    _key: 'block-timeline-1',
    marker: null,
    heading: 'Kick off',
    body: [
      mockRawParagraphTextBlock<TRawTimelineItemBody>({
        _key: 'timeline-body-1',
        text: 'The project begins.',
      }),
    ],
    ...overrides,
  };
}

export function mockRawTimelineModule(
  overrides: Partial<TRawTimelineModule> = {},
): TRawTimelineModule {
  return {
    brandVariant: BRAND_VARIANT.PRIMARY,
    headingBlock: mockRawModuleHeadingBlock('How it works'),
    markerStyle: TIMELINE_MARKER_STYLE.NUMBERED,
    items: [
      mockRawTimelineItem(),
      mockRawTimelineItem({
        _key: 'block-timeline-2',
        heading: 'Ship',
        body: null,
      }),
    ],
    orientation: TIMELINE_ORIENTATION.VERTICAL,
    ctaButtons: null,
    contentAlignment: null,
    itemAlignment: CONTENT_ALIGNMENT.LEFT,
    layout: null,
    ...overrides,
  };
}

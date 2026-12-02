import { filledLocalizedStringField } from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  readMembers,
  readObject,
  readTextBlocks,
  rule,
  type TFieldScope,
} from '@shinefold/config/content-model/format';
import { paragraphTextType } from '@shinefold/config/content-model/rich-text/listed-text';

import {
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  RULE_LEVEL,
  TIMELINE_ITEM_BODY_MAX_LENGTH,
  TIMELINE_MARKER_STYLE,
} from '@shinefold/config/constants';

const MARKER_MAX_LENGTH = 16;
const HEADING_MAX_LENGTH = 80;

const toSpanText = (blocks: unknown): string =>
  readTextBlocks(blocks)
    .flatMap(({ children }) => children ?? [])
    .map(({ text }) => text ?? '')
    .join(' ')
    .trim();

export const isEachTimelineItemBodyShort = ({ value }: TFieldScope): boolean =>
  readMembers(value).every(
    (entry) =>
      toSpanText(readObject(entry).value).length <=
      TIMELINE_ITEM_BODY_MAX_LENGTH,
  );

const headingField = filledLocalizedStringField('heading', {
  maxLength: HEADING_MAX_LENGTH,
});

export const timelineItemType = contentType({
  name: 'timelineItem',
  kind: CONTENT_TYPE_KIND.OBJECT,
  preview: { title: headingField.name },
  fields: [
    field.localized('marker', field.string(), {
      isHidden: ({ document }) =>
        document.markerStyle === TIMELINE_MARKER_STYLE.NUMBERED,
      rules: [
        rule.named(CONTENT_RULE.TIMELINE_MARKER_REQUIRED),
        rule.maxLength(MARKER_MAX_LENGTH),
      ],
    }),
    headingField,
    field.localized('body', field.richText({ type: paragraphTextType.name }), {
      rules: [
        rule.local(
          CONTENT_RULE.TIMELINE_ITEM_BODY_LENGTH,
          isEachTimelineItemBodyShort,
          { level: RULE_LEVEL.WARNING },
        ),
      ],
    }),
  ],
});

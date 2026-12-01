import {
  alignmentFields,
  brandVariantField,
  ctaButtonsField,
  dropdownField,
  layoutField,
  moduleHeadingBlockField,
  TITLE_FIELD,
  titleField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_ALIGNMENT,
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  MODULE_KIND,
  TIMELINE_MARKER_STYLE,
  TIMELINE_ORIENTATION,
} from '@shinefold/config/constants';

const ITEMS_MIN = 2;
const ITEMS_MAX = 8;
const LEFT_OR_CENTER = [CONTENT_ALIGNMENT.LEFT, CONTENT_ALIGNMENT.CENTER];

export const timelineModule = contentType({
  name: 'module_timeline',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.EXPLAINERS,
  preview: { title: TITLE_FIELD },
  fields: [
    titleField(),
    brandVariantField(),
    moduleHeadingBlockField(),
    dropdownField('markerStyle', TIMELINE_MARKER_STYLE, {
      default: TIMELINE_MARKER_STYLE.NUMBERED,
      rules: [rule.required()],
    }),
    field.array('items', {
      of: [field.named('timelineItem')],
      rules: [
        rule.required(),
        rule.min(ITEMS_MIN),
        rule.max(ITEMS_MAX),
        rule.named(CONTENT_RULE.TIMELINE_HORIZONTAL_ITEM_CAP),
      ],
    }),
    dropdownField('orientation', TIMELINE_ORIENTATION, {
      default: TIMELINE_ORIENTATION.VERTICAL,
      rules: [rule.required()],
    }),
    ctaButtonsField(),
    ...alignmentFields({ allow: LEFT_OR_CENTER }, [
      {
        name: 'itemAlignment',
        allow: LEFT_OR_CENTER,
        default: CONTENT_ALIGNMENT.LEFT,
        rules: [rule.required()],
      },
    ]),
    layoutField(),
  ],
});

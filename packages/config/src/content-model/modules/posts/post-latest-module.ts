import {
  cardModuleAppearance,
  moduleHeadingBlockField,
  showImagesField,
  TITLE_FIELD,
  titleField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  MODULE_KIND,
  RULE_LEVEL,
} from '@shinefold/config/constants';

import { doesPostCarouselFillRow } from './post-carousel';

const LIMIT_MAX = 12;

export const postLatestModule = contentType({
  name: 'module_postLatest',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.POSTS,
  preview: { title: TITLE_FIELD },
  ...cardModuleAppearance({
    content: [
      titleField(),
      moduleHeadingBlockField(),
      field.number('limit', {
        rules: [
          rule.required(),
          rule.integer(),
          rule.min(1),
          rule.max(LIMIT_MAX),
        ],
      }),
      showImagesField(),
    ],
    displayMode: {
      rules: [
        rule.local(
          CONTENT_RULE.POST_CAROUSEL_FILLS_ROW,
          doesPostCarouselFillRow,
          { level: RULE_LEVEL.WARNING },
        ),
      ],
    },
  }),
});

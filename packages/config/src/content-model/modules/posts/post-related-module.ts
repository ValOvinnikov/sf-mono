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
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  MODULE_KIND,
} from '@shinefold/config/constants';

const LIMIT_DEFAULT = 3;
const LIMIT_MAX = 6;

export const postRelatedModule = contentType({
  name: 'module_postRelated',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.POSTS,
  preview: { title: TITLE_FIELD },
  ...cardModuleAppearance({
    content: [
      titleField(),
      moduleHeadingBlockField(),
      field.number('limit', {
        default: LIMIT_DEFAULT,
        rules: [
          rule.required(),
          rule.integer(),
          rule.min(1),
          rule.max(LIMIT_MAX),
        ],
      }),
      showImagesField(),
    ],
    displayMode: true,
  }),
});

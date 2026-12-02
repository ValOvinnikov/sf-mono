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

const PAGE_SIZE_MAX = 24;

export const postListModule = contentType({
  name: 'module_postList',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.POSTS,
  preview: { title: TITLE_FIELD },
  ...cardModuleAppearance({
    content: [
      titleField(),
      moduleHeadingBlockField(),
      field.number('pageSize', {
        rules: [
          rule.required(),
          rule.integer(),
          rule.min(1),
          rule.max(PAGE_SIZE_MAX),
        ],
      }),
      showImagesField(),
    ],
  }),
});

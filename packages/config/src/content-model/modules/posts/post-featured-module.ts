import {
  cardModuleAppearance,
  moduleHeadingBlockField,
  postSourceField,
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
  POST_PAGE_TYPE,
  POST_SOURCE,
  REFERENCE_FILTER,
} from '@shinefold/config/constants';

import {
  arePinnedPostsSet,
  isFeaturedPostLimitSet,
  isNotNewestFeatured,
  isNotPinned,
} from './post-source';

const POSTS_FIELDSET = 'posts';
const FEATURED_POSTS_MAX = 3;

export const postFeaturedModule = contentType({
  name: 'module_postFeatured',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.POSTS,
  preview: { title: TITLE_FIELD },
  ...cardModuleAppearance({
    fieldsets: [{ name: POSTS_FIELDSET }],
    content: [
      titleField(),
      moduleHeadingBlockField(),
      postSourceField({
        default: POST_SOURCE.PINNED,
        fieldset: POSTS_FIELDSET,
      }),
      field.array('posts', {
        fieldset: POSTS_FIELDSET,
        of: [
          field.reference({
            to: [POST_PAGE_TYPE],
            filter: REFERENCE_FILTER.PUBLISHED_POST,
          }),
        ],
        isHidden: isNotPinned,
        rules: [
          rule.unique(),
          rule.max(FEATURED_POSTS_MAX),
          rule.local(CONTENT_RULE.PINNED_POSTS_REQUIRED, arePinnedPostsSet),
        ],
      }),
      field.number('limit', {
        fieldset: POSTS_FIELDSET,
        default: FEATURED_POSTS_MAX,
        isHidden: isNotNewestFeatured,
        rules: [
          rule.integer(),
          rule.min(1),
          rule.max(FEATURED_POSTS_MAX),
          rule.local(
            CONTENT_RULE.FEATURED_POST_LIMIT_REQUIRED,
            isFeaturedPostLimitSet,
          ),
        ],
      }),
      showImagesField(),
    ],
    displayMode: true,
    hasColumns: false,
  }),
});

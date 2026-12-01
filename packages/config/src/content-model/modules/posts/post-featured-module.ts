import {
  cardModuleAppearance,
  dropdownField,
  moduleHeadingBlockField,
  showImagesField,
  titleField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_LOOKUP_RULE,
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
  isNotPostSource,
} from './post-source';

const POSTS_FIELDSET = 'posts';
const FEATURED_POSTS_MAX = 3;

export const postFeaturedModule = contentType({
  name: 'module_postFeatured',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.POSTS,
  preview: { title: 'title' },
  ...cardModuleAppearance({
    fieldsets: [{ name: POSTS_FIELDSET }],
    content: [
      titleField(),
      moduleHeadingBlockField(),
      dropdownField('postSource', POST_SOURCE, {
        fieldset: POSTS_FIELDSET,
        default: POST_SOURCE.PINNED,
        rules: [
          rule.required(),
          rule.lookup(CONTENT_LOOKUP_RULE.NEWEST_FEATURED_HAS_CANDIDATE),
        ],
      }),
      field.array('posts', {
        fieldset: POSTS_FIELDSET,
        of: [
          field.reference({
            to: [POST_PAGE_TYPE],
            filter: REFERENCE_FILTER.PUBLISHED_POST,
          }),
        ],
        isHidden: isNotPostSource(POST_SOURCE.PINNED),
        rules: [
          rule.unique(),
          rule.max(FEATURED_POSTS_MAX),
          rule.local(CONTENT_RULE.PINNED_POSTS_REQUIRED, arePinnedPostsSet),
        ],
      }),
      field.number('limit', {
        fieldset: POSTS_FIELDSET,
        default: FEATURED_POSTS_MAX,
        isHidden: isNotPostSource(POST_SOURCE.NEWEST_FEATURED),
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

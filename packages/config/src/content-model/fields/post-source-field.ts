import { rule, type TFieldScope } from '@shinefold/config/content-model/format';

import {
  CONTENT_LOOKUP_RULE,
  POST_SOURCE,
  type TPostSource,
} from '@shinefold/config/constants';

import { dropdownField } from './tile-field';

export const POST_SOURCE_FIELD = 'postSource';
export const PINNED_POST_FIELD = 'post';
export const POST_FEATURED_FIELD = 'featured';
export const POST_PUBLISHED_AT_FIELD = 'publishedAt';
export const POST_SEND_TO_SUBSCRIBERS_FIELD = 'sendToSubscribers';

type TPostSourceFieldOptions = { default: TPostSource; fieldset?: string };

export const postSourceField = ({
  default: defaultValue,
  fieldset,
}: TPostSourceFieldOptions) =>
  dropdownField(POST_SOURCE_FIELD, POST_SOURCE, {
    default: defaultValue,
    fieldset,
    rules: [
      rule.required(),
      rule.lookup(CONTENT_LOOKUP_RULE.NEWEST_FEATURED_HAS_CANDIDATE),
    ],
  });

export const isPostSource =
  (source: TPostSource) =>
  ({ parent }: TFieldScope): boolean =>
    parent[POST_SOURCE_FIELD] === source;

import { REDIRECT_TYPE } from '@platform/constants/content-editor';
import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import {
  POST_PUBLISHED_AT_FIELD,
  POST_TAKEAWAYS_FIELD,
  REDIRECT_IS_AUTOMATIC_FIELD,
  TOPIC_FIELD,
} from '@shinefold/config/content-model';
import { AI_SUGGESTED_FIELDS_FIELD } from '@shinefold/config/content-model/fields';
import { CONTENT_COPY } from '@shinefold/db/constants';
import type { TContentListValue } from '@shinefold/db/queries/content-documents/list-content-document-rows';

export const CONTENT_LIST_VALUE = {
  PUBLISHED_AT: 'PUBLISHED_AT',
  TOPIC_ID: 'TOPIC_ID',
  SLUG: 'SLUG',
  AI_SUGGESTED_FIELDS: 'AI_SUGGESTED_FIELDS',
} as const;

export const CONTENT_LIST_VALUES_BY_TYPE: Readonly<
  Record<string, Record<string, TContentListValue>>
> = {
  [POST_PAGE_TYPE]: {
    [CONTENT_LIST_VALUE.PUBLISHED_AT]: {
      path: POST_PUBLISHED_AT_FIELD,
      copy: CONTENT_COPY.PUBLISHED,
    },
    [CONTENT_LIST_VALUE.TOPIC_ID]: {
      path: `${TOPIC_FIELD}._ref`,
      copy: CONTENT_COPY.DRAFT,
    },
    [CONTENT_LIST_VALUE.AI_SUGGESTED_FIELDS]: {
      path: AI_SUGGESTED_FIELDS_FIELD,
      copy: CONTENT_COPY.DRAFT,
    },
  },
};

export const DUPLICATE_CLEARED_FIELDS_BY_TYPE: Readonly<
  Record<string, readonly string[]>
> = {
  [POST_PAGE_TYPE]: [POST_PUBLISHED_AT_FIELD, POST_TAKEAWAYS_FIELD],
  [REDIRECT_TYPE]: [REDIRECT_IS_AUTOMATIC_FIELD],
};

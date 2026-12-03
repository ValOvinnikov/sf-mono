import {
  TITLE_FIELD,
  TOPIC_FIELD,
} from '@shinefold/config/content-model/fields';

export const POST_FIELD = {
  TITLE: TITLE_FIELD,
  HEADING_BLOCK: 'headingBlock',
  HEADING: 'heading',
  SUPPORTING_TEXT: 'supportingText',
  SLUG: 'slug',
  CONTENT: 'content',
  PUBLISHED_AT: 'publishedAt',
  FEATURED: 'featured',
  AUTHOR: 'author',
  TOPIC: TOPIC_FIELD,
  TAGS: 'tags',
  HERO_IMAGE: 'heroImage',
  SUMMARY: 'postTakeaways',
  SEND_TO_SUBSCRIBERS: 'sendToSubscribers',
  SEO: 'seo',
  CONTENT_ALIGNMENT: 'contentAlignment',
} as const;

export const POST_PUBLISHING_FIELDS = [
  POST_FIELD.PUBLISHED_AT,
  POST_FIELD.SLUG,
  POST_FIELD.FEATURED,
];

export const POST_ORGANISE_FIELDS = [
  POST_FIELD.AUTHOR,
  POST_FIELD.TOPIC,
  POST_FIELD.TAGS,
  POST_FIELD.HERO_IMAGE,
];

export const POST_SEARCH_AND_SHARING_FIELDS = [POST_FIELD.SEO];

export const POST_LAYOUT_FIELDS = [POST_FIELD.CONTENT_ALIGNMENT];

export const POST_SIDE_PANEL_FIELDS: readonly string[] = [
  ...POST_PUBLISHING_FIELDS,
  ...POST_ORGANISE_FIELDS,
  POST_FIELD.SUMMARY,
  POST_FIELD.SEND_TO_SUBSCRIBERS,
  ...POST_SEARCH_AND_SHARING_FIELDS,
  ...POST_LAYOUT_FIELDS,
];

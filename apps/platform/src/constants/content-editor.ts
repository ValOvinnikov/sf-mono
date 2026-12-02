import type { TValueOf } from '@shinefold/config/utils';
import { MEMBERSHIP_ROLE, type TMembershipRole } from '@shinefold/db/constants';

export const CONTENT_SEGMENT = 'content';

export const CONTENT_SECTION = {
  MORE: 'more',
  TOPICS: 'topics',
  TAGS: 'tags',
  PEOPLE: 'people',
  REUSABLE_BLOCKS: 'reusable-blocks',
  LINKS: 'links',
  SITE_DETAILS: 'site-details',
  TRASH: 'trash',
} as const;

export type TContentSection = TValueOf<typeof CONTENT_SECTION>;

export const MORE_CONTENT_SECTIONS = [
  CONTENT_SECTION.TOPICS,
  CONTENT_SECTION.TAGS,
  CONTENT_SECTION.PEOPLE,
  CONTENT_SECTION.REUSABLE_BLOCKS,
  CONTENT_SECTION.LINKS,
  CONTENT_SECTION.SITE_DETAILS,
  CONTENT_SECTION.TRASH,
] as const satisfies readonly TContentSection[];

export const CONTENT_EDITOR_ROLES: readonly TMembershipRole[] = [
  MEMBERSHIP_ROLE.OWNER,
  MEMBERSHIP_ROLE.EDITOR,
];

export const CONTENT_EDITOR_LOG = {
  REVALIDATE_ERROR: 'content_editor.revalidate_error',
  REVALIDATE_FAILED: 'content_editor.revalidate_failed',
  REVALIDATE_SKIPPED: 'content_editor.revalidate_skipped',
} as const;

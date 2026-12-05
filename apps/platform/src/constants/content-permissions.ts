import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { TEMPLATE_TYPE_PREFIX } from '@shinefold/config/constants';
import { contentTypes } from '@shinefold/config/content-model';
import type { TValueOf } from '@shinefold/config/utils';

export const OWNER_ONLY_SECTION = {
  TEMPLATES: 'TEMPLATES',
  NAVIGATION: 'NAVIGATION',
  FOOTER: 'FOOTER',
  REDIRECTS: 'REDIRECTS',
  SITE_DETAILS: 'SITE_DETAILS',
} as const;

export type TOwnerOnlySection = TValueOf<typeof OWNER_ONLY_SECTION>;

export const OWNER_ONLY_SECTION_TYPES = {
  [OWNER_ONLY_SECTION.TEMPLATES]: contentTypes
    .map(({ name }) => name)
    .filter((name) => name.startsWith(TEMPLATE_TYPE_PREFIX)),
  [OWNER_ONLY_SECTION.NAVIGATION]:
    CONTENT_SECTION_EDITORS[CONTENT_SECTION.NAVIGATION].types,
  [OWNER_ONLY_SECTION.FOOTER]:
    CONTENT_SECTION_EDITORS[CONTENT_SECTION.FOOTER].types,
  [OWNER_ONLY_SECTION.REDIRECTS]:
    CONTENT_SECTION_EDITORS[CONTENT_SECTION.REDIRECTS].types,
  [OWNER_ONLY_SECTION.SITE_DETAILS]:
    CONTENT_SECTION_EDITORS[CONTENT_SECTION.SITE_DETAILS].types,
} as const satisfies Record<TOwnerOnlySection, readonly string[]>;

export const CONTENT_ACTION = {
  CREATE: 'CREATE',
  DUPLICATE: 'DUPLICATE',
  EDIT: 'EDIT',
  PUBLISH: 'PUBLISH',
  UNPUBLISH: 'UNPUBLISH',
  DISCARD: 'DISCARD',
  MOVE_TO_TRASH: 'MOVE_TO_TRASH',
} as const;

export type TContentAction = TValueOf<typeof CONTENT_ACTION>;

export const ARCHIVED_REFUSED_ACTIONS: readonly TContentAction[] = [
  CONTENT_ACTION.CREATE,
  CONTENT_ACTION.DUPLICATE,
];

export const PAGE_OWNER_ONLY_ACTIONS: readonly TContentAction[] = [
  CONTENT_ACTION.UNPUBLISH,
  CONTENT_ACTION.MOVE_TO_TRASH,
];

export const CONTENT_PERMISSION_REFUSAL = {
  OWNER_ONLY: 'OWNER_ONLY',
} as const;

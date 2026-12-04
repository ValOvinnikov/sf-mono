import {
  CONTENT_SECTION,
  REDIRECT_TYPE,
  SITE_DETAILS_TYPE,
  type TContentSection,
} from '@platform/constants/content-editor';
import { TEMPLATE_TYPE_PREFIX } from '@shinefold/config/constants';
import { contentTypes } from '@shinefold/config/content-model';
import type { TValueOf } from '@shinefold/config/utils';

export const NAVIGATION_TYPE = 'settings_navigation';

export const FOOTER_TYPE = 'settings_footer';

export const OWNER_ONLY_SECTION_TYPES = {
  [CONTENT_SECTION.TEMPLATES]: contentTypes
    .map(({ name }) => name)
    .filter((name) => name.startsWith(TEMPLATE_TYPE_PREFIX)),
  [CONTENT_SECTION.NAVIGATION]: [NAVIGATION_TYPE],
  [CONTENT_SECTION.FOOTER]: [FOOTER_TYPE],
  [CONTENT_SECTION.REDIRECTS]: [REDIRECT_TYPE],
  [CONTENT_SECTION.SITE_DETAILS]: [SITE_DETAILS_TYPE],
} as const satisfies Partial<Record<TContentSection, readonly string[]>>;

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

export const PAGE_OWNER_ONLY_ACTIONS: readonly TContentAction[] = [
  CONTENT_ACTION.UNPUBLISH,
  CONTENT_ACTION.MOVE_TO_TRASH,
];

export const CONTENT_PERMISSION_REFUSAL = {
  OWNER_ONLY: 'OWNER_ONLY',
} as const;

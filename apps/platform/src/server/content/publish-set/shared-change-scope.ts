import 'server-only';

import {
  OWNER_ONLY_SECTION,
  OWNER_ONLY_SECTION_TYPES,
} from '@platform/constants/content-permissions';
import {
  loadOwnIds,
  SECTION_PLACES,
  TEMPLATE_PLACES,
  type TUsePlaces,
} from '@platform/server/content-editor/load-module-section-uses';
import { contentTypes } from '@shinefold/config/content-model';
import { isOneOf } from '@shinefold/utils/primitives';

import type { TPublishSetMember } from './publish-set-types';

export type TSharedChangeScope = {
  places: TUsePlaces;
  loadOwnIds: (
    tenantId: string,
    rootId: string,
  ) => Promise<ReadonlySet<string>>;
};

export const SECTION_SCOPE: TSharedChangeScope = {
  places: SECTION_PLACES,
  loadOwnIds,
};

const EVERY_TYPE = contentTypes.map(({ name }) => name);

export const LINK_SCOPE: TSharedChangeScope = {
  places: { direct: EVERY_TYPE, viaTemplate: EVERY_TYPE },
  loadOwnIds: async (_tenantId, rootId) => new Set([rootId]),
};

const isTemplateType = (type: string) =>
  isOneOf(OWNER_ONLY_SECTION_TYPES[OWNER_ONLY_SECTION.TEMPLATES], type);

export const memberPlacesOf = (type: string, places: TUsePlaces) =>
  isTemplateType(type) ? TEMPLATE_PLACES : places;

export const withTemplateMemberIds = (
  rootIds: ReadonlySet<string>,
  members: readonly TPublishSetMember[],
): ReadonlySet<string> =>
  new Set([
    ...rootIds,
    ...members
      .filter(({ document }) => isTemplateType(document._type))
      .map(({ id }) => id),
  ]);

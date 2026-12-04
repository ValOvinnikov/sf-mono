import 'server-only';

import { documentTitlePathsByType } from '@platform/server/content-editor/list-content-rows';
import { contentTypes } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { groupBy, values } from 'remeda';

import {
  toPage,
  toSharedChangesCheck,
  type TSharedChangeLookup,
} from './find-shared-changes';
import type { TSharedChange } from './publish-set-types';

const findSharedLinkChanges = async ({
  tenant,
  set: { root, members },
}: TSharedChangeLookup): Promise<TSharedChange[]> => {
  if (!hasArrayGotItems(members)) return [];

  const uses = await queries.contentDocuments.listContentDocumentUses(
    tenant.id,
    members.map(({ id }) => id),
    CONTENT_COPY.PUBLISHED,
    documentTitlePathsByType(contentTypes.map(({ name }) => name)),
  );

  return members.flatMap(({ id, title, document: { _type: type } }) => {
    const places = values(
      groupBy(
        (uses[id]?.referrers ?? []).filter(
          (referrer) => referrer.id !== root.id,
        ),
        ({ id: placeId, translationGroupId }) => translationGroupId ?? placeId,
      ),
    ).flatMap((group) => toPage(group, tenant));

    return hasArrayGotItems(places) ? [{ id, type, title, pages: places }] : [];
  });
};

export const sharedLinkChangesCheck = toSharedChangesCheck(
  findSharedLinkChanges,
);

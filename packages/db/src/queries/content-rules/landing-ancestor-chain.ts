import { LANDING_PAGE_MAX_DEPTH } from '@shinefold/config/constants';
import { LANDING_PARENT_FIELD } from '@shinefold/config/content-model/fields';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';

import { readReferenceId } from './document-fields';

export const LANDING_TYPE = 'page_landing';

type TLandingsById = ReadonlyMap<string, TContentDocument>;

function collectAncestors(
  landingsById: TLandingsById,
  id: TMaybeUndefined<string>,
  levelsLeft: number,
): TContentDocument[] {
  const landing = id && levelsLeft > 0 ? landingsById.get(id) : undefined;

  return landing
    ? [
        landing,
        ...collectAncestors(
          landingsById,
          readReferenceId(landing[LANDING_PARENT_FIELD]),
          levelsLeft - 1,
        ),
      ]
    : [];
}

export function toLandingAncestorChain(
  landings: readonly TContentDocument[],
  parentId: string,
): TContentDocument[] {
  return collectAncestors(
    new Map(landings.map((landing) => [landing._id, landing])),
    parentId,
    LANDING_PAGE_MAX_DEPTH,
  );
}

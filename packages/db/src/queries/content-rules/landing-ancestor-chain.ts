import { LANDING_PAGE_MAX_DEPTH } from '@shinefold/config/constants';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';

import { readReferenceId } from './document-fields';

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
          readReferenceId(landing['parent']),
          levelsLeft - 1,
        ),
      ]
    : [];
}

export function toLandingAncestorChain(
  landingsById: TLandingsById,
  parentId: string,
): TContentDocument[] {
  return collectAncestors(landingsById, parentId, LANDING_PAGE_MAX_DEPTH);
}

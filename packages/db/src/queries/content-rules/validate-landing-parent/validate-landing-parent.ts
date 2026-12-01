import {
  CONTENT_LOOKUP_RULE,
  LANDING_PAGE_MAX_DEPTH,
  LANDING_PARENT_CASE,
  type TLandingParentCase,
} from '@shinefold/config/constants';
import { LANDING_PARENT_FIELD } from '@shinefold/config/content-model/fields';
import type { TContentDocument } from '@shinefold/config/types';
import type { TContentRuleProblem } from '@shinefold/db/queries/content-rules/content-rule-check';
import { listDocumentsOfType } from '@shinefold/db/queries/content-rules/current-documents';
import {
  languageOrNone,
  readReferenceId,
} from '@shinefold/db/queries/content-rules/document-fields';
import { toLandingAncestorChain } from '@shinefold/db/queries/content-rules/landing-ancestor-chain';
import { hasLength } from '@shinefold/utils/primitives';
import { toPublishedId } from '@shinefold/utils/sanity-document-id';

function toProblems(
  landingParentCase: TLandingParentCase,
): TContentRuleProblem[] {
  return [
    {
      path: [LANDING_PARENT_FIELD],
      code: CONTENT_LOOKUP_RULE.LANDING_PARENT,
      params: { case: landingParentCase },
    },
  ];
}

function subtreeHeight(
  landings: readonly TContentDocument[],
  id: string,
  levelsLeft: number,
): number {
  const children = landings.filter(
    (landing) => readReferenceId(landing[LANDING_PARENT_FIELD]) === id,
  );

  return levelsLeft > 0 && hasLength(children)
    ? 1 +
        Math.max(
          ...children.map(({ _id }) =>
            subtreeHeight(landings, _id, levelsLeft - 1),
          ),
        )
    : 0;
}

export async function validateLandingParent(
  tenantId: string,
  document: TContentDocument,
): Promise<TContentRuleProblem[]> {
  const parentId = readReferenceId(document[LANDING_PARENT_FIELD]);

  if (!parentId) return [];

  const id = toPublishedId(document._id);

  if (toPublishedId(parentId) === id) {
    return toProblems(LANDING_PARENT_CASE.CYCLE);
  }

  const landings = await listDocumentsOfType(tenantId, document._type);
  const ancestors = toLandingAncestorChain(
    new Map(landings.map((landing) => [landing._id, landing])),
    parentId,
  );
  const [parent] = ancestors;

  if (!parent) return [];

  if (ancestors.some(({ _id }) => _id === id)) {
    return toProblems(LANDING_PARENT_CASE.CYCLE);
  }

  if (languageOrNone(parent) !== languageOrNone(document)) {
    return toProblems(LANDING_PARENT_CASE.LANGUAGE);
  }

  const depth =
    ancestors.length +
    1 +
    subtreeHeight(landings, id, LANDING_PAGE_MAX_DEPTH - 1);

  return depth > LANDING_PAGE_MAX_DEPTH
    ? toProblems(LANDING_PARENT_CASE.DEPTH)
    : [];
}

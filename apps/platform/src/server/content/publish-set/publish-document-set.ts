import 'server-only';

import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import { changedElsewhereValues } from '@platform/server/content/changed-elsewhere-values';
import { isErrorProblem } from '@platform/utils/content-field-problem/content-field-problem';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME } from '@shinefold/config';
import {
  type TContentModelContext,
  type TContentProblem,
  validateContentDocument,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasArrayGotItems, hasLength } from '@shinefold/utils/primitives';
import { isDefined } from 'remeda';

import { publishListedDocuments } from './publish-listed-documents';
import type {
  TPublishDocumentSet,
  TPublishSetDocument,
  TPublishSetResult,
} from './publish-set-types';

export type TPublishSetCheck = (
  set: TPublishDocumentSet,
) => Promise<TMaybeUndefined<TPublishSetResult>>;

type TDocumentSetPublish = {
  tenantId: string;
  userId: string;
  set: TPublishDocumentSet;
  context: TContentModelContext;
  checks?: readonly TPublishSetCheck[];
};

const isCurrent = ({ revision, stored }: TPublishSetDocument) =>
  revision === stored.revision;

export const documentSetProblems = (
  { root, members }: TPublishDocumentSet,
  context: TContentModelContext,
): TContentProblem[] =>
  [
    ...(root.hasDraft && isCurrent(root)
      ? validateContentDocument(root.document, context)
      : []),
    ...members.filter(isCurrent).flatMap(({ document, prefix }) =>
      validateContentDocument(document, context).map((problem) => ({
        ...problem,
        path: [...prefix, ...problem.path],
      })),
    ),
  ].filter(isErrorProblem);

export const staleDocumentRefusal = ({
  root,
  members,
}: TPublishDocumentSet): TMaybeUndefined<TPublishSetResult> => {
  const stale = [root, ...members].find((document) => !isCurrent(document));

  return (
    stale &&
    refusedOutcome(CONTENT_PUBLISH_REFUSAL.CHANGED_ELSEWHERE, {
      ...changedElsewhereValues({ ...stale.stored, updatedByName: undefined }),
      documentId: stale.id,
    })
  );
};

export const listedDocuments = ({ root, members }: TPublishDocumentSet) =>
  [...(root.hasDraft ? [root] : []), ...members].map(({ id, revision }) => ({
    id,
    revision,
  }));

export const publishDocumentSet = async ({
  tenantId,
  userId,
  set,
  context,
  checks = [],
}: TDocumentSetPublish): Promise<TPublishSetResult> => {
  const problems = documentSetProblems(set, context);
  if (hasLength(problems)) return { outcome: ACTION_OUTCOME.INVALID, problems };

  const listed = listedDocuments(set);
  if (!hasArrayGotItems(listed)) {
    return refusedOutcome(CONTENT_PUBLISH_REFUSAL.NOTHING_TO_PUBLISH);
  }

  const refusal = (await Promise.all(checks.map((check) => check(set)))).find(
    isDefined,
  );
  if (refusal) return refusal;

  const published = await publishListedDocuments(tenantId, userId, listed);
  if (!published.ok) return published.error;

  const documents = published.data;
  return {
    outcome: ACTION_OUTCOME.SUCCESS,
    revision:
      documents.find(({ id }) => id === set.root.id)?.revision ??
      set.root.revision,
    published: documents,
  };
};

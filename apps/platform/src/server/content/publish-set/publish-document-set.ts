import 'server-only';

import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import { changedElsewhereValues } from '@platform/server/content/changed-elsewhere-values';
import { revalidatePublished } from '@platform/server/content/revalidate-published';
import { isErrorProblem } from '@platform/utils/content-field-problem/content-field-problem';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME } from '@shinefold/config';
import {
  type TContentModelContext,
  type TContentProblem,
  validateContentDocument,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_WRITE_REFUSAL } from '@shinefold/db/constants';
import type { TContentWriteRefusal } from '@shinefold/db/queries/content-documents';
import { hasArrayGotItems, hasLength } from '@shinefold/utils/primitives';
import { isDefined } from 'remeda';

import type {
  TPublishDocumentSet,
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

export const documentSetProblems = (
  { root, members }: TPublishDocumentSet,
  context: TContentModelContext,
): TContentProblem[] =>
  [
    ...(root.hasDraft ? validateContentDocument(root.document, context) : []),
    ...members.flatMap(({ document, prefix }) =>
      validateContentDocument(document, context).map((problem) => ({
        ...problem,
        path: [...prefix, ...problem.path],
      })),
    ),
  ].filter(isErrorProblem);

const listedDocuments = ({ root, members }: TPublishDocumentSet) =>
  [...(root.hasDraft ? [root] : []), ...members].map(({ id, revision }) => ({
    id,
    revision,
  }));

export const writeRefusal = (refusals: readonly TContentWriteRefusal[]) => {
  const moved = refusals.find(
    (refusal) => refusal.reason === CONTENT_WRITE_REFUSAL.REVISION_MOVED,
  );

  return moved?.reason === CONTENT_WRITE_REFUSAL.REVISION_MOVED
    ? refusedOutcome(CONTENT_PUBLISH_REFUSAL.CHANGED_ELSEWHERE, {
        ...changedElsewhereValues(moved.lastSave),
        documentId: moved.id,
      })
    : refusedOutcome(CONTENT_PUBLISH_REFUSAL.NOTHING_TO_PUBLISH);
};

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

  const published = await queries.contentDocuments.publishContentDocuments(
    tenantId,
    listed,
    userId,
  );
  if (!published.ok) return writeRefusal(published.error);

  const { documents } = published.data;
  await Promise.all(
    documents.map((document) => revalidatePublished(tenantId, document)),
  );

  return {
    outcome: ACTION_OUTCOME.SUCCESS,
    revision:
      documents.find(({ id }) => id === set.root.id)?.revision ??
      set.root.revision,
    published: documents.map(({ id, revision }) => ({ id, revision })),
  };
};

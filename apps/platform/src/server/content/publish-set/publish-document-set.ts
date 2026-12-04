import 'server-only';

import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import { changedElsewhereValues } from '@platform/server/content/changed-elsewhere-values';
import { revalidatePublished } from '@platform/server/content/revalidate-published';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME } from '@shinefold/config';
import type {
  TContentModelContext,
  TContentProblem,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_WRITE_REFUSAL } from '@shinefold/db/constants';
import type { TContentWriteRefusal } from '@shinefold/db/queries/content-documents';
import { okResult } from '@shinefold/utils';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { isDefined } from 'remeda';

import { checkDocumentSet, isCurrent } from './check-document-set';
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
  checkedProblems?: TContentProblem[];
};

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
  checkedProblems,
}: TDocumentSetPublish): Promise<TPublishSetResult> => {
  const checked = checkedProblems
    ? okResult(checkedProblems)
    : await checkDocumentSet(tenantId, set, context);
  if (!checked.ok) return checked.error;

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
    problems: checked.data,
  };
};

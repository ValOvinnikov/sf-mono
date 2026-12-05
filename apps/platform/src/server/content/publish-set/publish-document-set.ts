import 'server-only';

import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import { changedElsewhereValues } from '@platform/server/content/changed-elsewhere-values';
import { planLandingRedirectWrites } from '@platform/server/content/landing-redirects/plan-landing-redirect-writes';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME } from '@shinefold/config';
import type {
  TContentModelContext,
  TContentProblem,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { okResult } from '@shinefold/utils';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { isDefined } from 'remeda';

import { checkDocumentSet, isCurrent } from './check-document-set';
import { publishListedDocuments } from './publish-listed-documents';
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
}: TPublishDocumentSet) => {
  const stale = [root, ...members].find((document) => !isCurrent(document));

  return (
    stale &&
    refusedOutcome(CONTENT_PUBLISH_REFUSAL.CHANGED_ELSEWHERE, {
      ...changedElsewhereValues({ ...stale.stored, updatedByName: undefined }),
      documentId: stale.id,
    })
  );
};

const publishedEntries = ({ root, members }: TPublishDocumentSet) => [
  ...(root.hasDraft ? [root] : []),
  ...members,
];

export const publishedDocuments = (set: TPublishDocumentSet) =>
  publishedEntries(set).map(({ document }) => document);

export const listedDocuments = (set: TPublishDocumentSet) =>
  publishedEntries(set).map(({ id, revision }) => ({ id, revision }));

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

  const published = await publishListedDocuments({
    tenantId,
    userId,
    rootId: set.root.id,
    listed,
    redirects: await planLandingRedirectWrites(
      tenantId,
      publishedDocuments(set),
    ),
  });
  if (!published.ok) return published.error;

  const documents = published.data;
  return {
    outcome: ACTION_OUTCOME.SUCCESS,
    revision:
      documents.find(({ id }) => id === set.root.id)?.revision ??
      set.root.revision,
    published: documents,
    problems: checked.data,
  };
};

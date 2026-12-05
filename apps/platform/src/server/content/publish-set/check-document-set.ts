import 'server-only';

import { runPublishChecks } from '@platform/server/content/publish-checks/run-publish-checks';
import type { TContentModelContext } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { indexBy } from 'remeda';

import type {
  TPublishDocumentSet,
  TPublishSetDocument,
} from './publish-set-types';

export const isCurrent = ({ revision, stored }: TPublishSetDocument) =>
  revision === stored.revision;

export const checkDocumentSet = async (
  tenantId: string,
  { root, members }: TPublishDocumentSet,
  context: TContentModelContext,
) => {
  const checked = [
    ...(root.hasDraft && isCurrent(root) ? [{ ...root, prefix: [] }] : []),
    ...members.filter(isCurrent),
  ];
  const published = indexBy(
    await queries.contentDocuments.getContentDocuments(
      tenantId,
      checked.map(({ id }) => id),
      CONTENT_COPY.PUBLISHED,
    ),
    ({ document }) => document._id,
  );

  return runPublishChecks(
    { tenantId, documentId: root.id, context },
    checked.map(({ id, document, prefix }) => ({
      draft: document,
      published: published[id]?.document,
      prefix,
    })),
  );
};

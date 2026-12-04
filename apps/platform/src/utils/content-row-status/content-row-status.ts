import type { TContentDocumentStatus } from '@platform/constants/content-editor';
import { CONTENT_LIST_VALUE } from '@platform/constants/content-type-values';
import { contentDocumentStatus } from '@platform/utils/content-document-status/content-document-status';
import { storedMoment } from '@platform/utils/local-date-time/local-date-time';
import type { TContentDocumentListRow } from '@shinefold/db/queries/content-documents/content-document-rows';

type TStatusRow = Pick<TContentDocumentListRow, 'hasDraft' | 'hasPublished'> & {
  values?: Readonly<Record<string, unknown>>;
};

export type TContentRowStatus = {
  status: TContentDocumentStatus;
  publishedAt?: Date;
};

export const contentRowStatus = (row: TStatusRow): TContentRowStatus => {
  const publishedAt = storedMoment(
    row.values?.[CONTENT_LIST_VALUE.PUBLISHED_AT],
  );

  return {
    status: contentDocumentStatus({ ...row, publishedAt }),
    ...(publishedAt && { publishedAt }),
  };
};

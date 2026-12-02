import type { TContentDocumentStatus } from '@platform/constants/content-editor';
import { contentDocumentStatus } from '@platform/utils/content-document-status/content-document-status';
import { contentTitleText } from '@platform/utils/content-document-title/content-document-title';
import type {
  TLocaleIsoCode,
  TReferenceFilter,
} from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { TContentDocumentListRow } from '@shinefold/db/queries/content-documents';

export type TReferenceCandidate = {
  id: string;
  type: string;
  title: TMaybeUndefined<string>;
  status: TContentDocumentStatus;
};

export type TReferenceSource = {
  types: readonly string[];
  filter: TMaybeUndefined<TReferenceFilter>;
};

export const toReferenceCandidate = (
  row: TContentDocumentListRow,
  language: TLocaleIsoCode,
): TReferenceCandidate => ({
  id: row.id,
  type: row.type,
  title: contentTitleText(row.title, language),
  status: contentDocumentStatus(row),
});

export type TReferencedDocuments = Record<string, TReferenceCandidate>;

import type { TContentDocumentStatus } from '@platform/constants/content-editor';
import { CONTENT_LIST_VALUE } from '@platform/constants/content-type-values';
import { contentDocumentStatus } from '@platform/utils/content-document-status/content-document-status';
import { contentTitleText } from '@platform/utils/content-document-title/content-document-title';
import type {
  TLocaleIsoCode,
  TReferenceFilter,
} from '@shinefold/config/constants';
import { SLUG_FIELD } from '@shinefold/config/content-model';
import { pageHref } from '@shinefold/config/routes';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { CONTENT_COPY } from '@shinefold/db/constants';
import type { TContentDocumentListRow } from '@shinefold/db/queries/content-documents';
import type { TContentListRowWithValues } from '@shinefold/db/queries/content-documents/list-content-document-rows';
import { isString } from '@shinefold/utils/primitives';
import { fromKeys } from 'remeda';

export type TReferenceCandidate = {
  id: string;
  type: string;
  title: TMaybeUndefined<string>;
  status: TContentDocumentStatus;
  address?: string;
};

export type TReferenceSource = {
  types: readonly string[];
  filter: TMaybeUndefined<TReferenceFilter>;
};

export const candidateAddressValues = (types: readonly string[]) =>
  fromKeys(types, () => ({
    [CONTENT_LIST_VALUE.SLUG]: {
      path: `${SLUG_FIELD}.current`,
      copy: CONTENT_COPY.DRAFT,
    },
  }));

export const toReferenceCandidate = (
  row: TContentDocumentListRow &
    Pick<Partial<TContentListRowWithValues>, 'values'>,
  language: TLocaleIsoCode,
): TReferenceCandidate => {
  const { id, type, title, values } = row;
  const slug = values?.[CONTENT_LIST_VALUE.SLUG];

  return {
    id,
    type,
    title: contentTitleText(title, language),
    status: contentDocumentStatus(row),
    address: values && pageHref(type, isString(slug) ? slug : null),
  };
};

export type TReferencedDocuments = Record<string, TReferenceCandidate>;

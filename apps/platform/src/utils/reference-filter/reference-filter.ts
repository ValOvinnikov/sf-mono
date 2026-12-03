import {
  isModuleTypeEntitled,
  REFERENCE_FILTER,
  type TLocaleIsoCode,
  type TModulePack,
  type TReferenceFilter,
} from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { TContentDocumentListRow } from '@shinefold/db/queries/content-documents';
import { groupBy, isNonNullish, values } from 'remeda';

export type TReferenceFilterScope = {
  documentId: string;
  defaultLanguage: TLocaleIsoCode;
  entitledModulePacks: readonly TModulePack[];
};

type TRows = readonly TContentDocumentListRow[];

const isInLanguage = (
  { language }: TContentDocumentListRow,
  defaultLanguage: TLocaleIsoCode,
) => (language ?? defaultLanguage) === defaultLanguage;

const onePerTranslationGroup = (
  rows: TRows,
  { defaultLanguage }: TReferenceFilterScope,
): TRows => {
  const offeredIds = new Set(
    values(groupBy(rows, (row) => row.translationGroupId))
      .map(
        (members) =>
          members.find((row) => isInLanguage(row, defaultLanguage)) ??
          members[0],
      )
      .filter(isNonNullish)
      .map(({ id }) => id),
  );

  return rows.filter(
    (row) => !row.translationGroupId || offeredIds.has(row.id),
  );
};

const inSameLanguage = (
  rows: TRows,
  { documentId }: TReferenceFilterScope,
): TRows => {
  const language = rows.find(({ id }) => id === documentId)?.language;

  return rows.filter((row) => row.language === language);
};

const OFFERED_ROWS = {
  [REFERENCE_FILTER.PUBLISHED_POST]: (rows: TRows) =>
    rows.filter(({ hasPublished }) => hasPublished),
  [REFERENCE_FILTER.ENTITLED_MODULE]: (
    rows: TRows,
    { entitledModulePacks }: TReferenceFilterScope,
  ) =>
    rows.filter(({ type }) => isModuleTypeEntitled(type, entitledModulePacks)),
  [REFERENCE_FILTER.ONE_PAGE_PER_TRANSLATION_GROUP]: onePerTranslationGroup,
  [REFERENCE_FILTER.OTHER_PAGE_IN_SAME_LANGUAGE]: inSameLanguage,
} satisfies Record<
  TReferenceFilter,
  (rows: TRows, scope: TReferenceFilterScope) => TRows
>;

export const filterReferenceRows = (
  rows: TRows,
  filter: TMaybeUndefined<TReferenceFilter>,
  scope: TReferenceFilterScope,
): TRows =>
  (filter ? OFFERED_ROWS[filter](rows, scope) : rows).filter(
    ({ id }) => id !== scope.documentId,
  );

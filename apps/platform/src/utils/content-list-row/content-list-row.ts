import { CONTENT_LIST_VALUE } from '@platform/constants/content-type-values';
import { contentTitleText } from '@platform/utils/content-document-title/content-document-title';
import { contentRowLanguage } from '@platform/utils/content-row-language/content-row-language';
import {
  contentRowStatus,
  type TContentRowStatus,
} from '@platform/utils/content-row-status/content-row-status';
import {
  LOCALE_ISO_CODES,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { TContentDocumentListRow } from '@shinefold/db/queries/content-documents/content-document-rows';
import type { TContentListRowWithValues } from '@shinefold/db/queries/content-documents/list-content-document-rows';
import { hasLength, isString } from '@shinefold/utils/primitives';
import { groupByProp, isArray, isDefined, sortBy } from 'remeda';

type TListDetails = Pick<
  TContentListRowWithValues,
  'createdAt' | 'updatedByName' | 'values'
>;

export type TContentListRow = {
  id: string;
  type: string;
  title: TMaybeUndefined<string>;
  language?: TLocaleIsoCode;
  languages: TLocaleIsoCode[];
  missingLanguages: TLocaleIsoCode[];
  updatedAt: Date;
  href: string;
  topicTitle?: string;
  isToReview?: boolean;
} & TContentRowStatus &
  Partial<TListDetails>;

export type TContentListLanguages = {
  defaultLanguage: TLocaleIsoCode;
  languages: readonly TLocaleIsoCode[];
  shownLanguage?: TLocaleIsoCode;
};

type TListableRow = TContentDocumentListRow &
  Pick<TContentListRowWithValues, 'missingLanguages'> &
  Partial<TListDetails>;

export const listRowLanguages = (
  row: TListableRow,
  groupRows: readonly TListableRow[],
  { languages }: TContentListLanguages,
): TLocaleIsoCode[] => {
  if (!row.language) return [...languages];

  const translated = groupRows.map(({ language }) => language);
  return Object.values(LOCALE_ISO_CODES).filter(
    (language) => language === row.language || translated.includes(language),
  );
};

export const toContentListRows = (
  rows: readonly TListableRow[],
  contentLanguages: TContentListLanguages,
  documentHref: (id: string) => string,
  topicTitles: Readonly<Record<string, unknown>> = {},
): TContentListRow[] => {
  const rowsByGroup = groupByProp(
    rows.filter(({ translationGroupId }) => isDefined(translationGroupId)),
    'translationGroupId',
  );
  const { defaultLanguage, shownLanguage = defaultLanguage } = contentLanguages;

  return sortBy(
    rows.map((row) => {
      const language = contentRowLanguage(row.language, shownLanguage);
      const titleOf = (value: unknown) =>
        contentTitleText(value, language) ??
        contentTitleText(value, defaultLanguage);
      const topicId = row.values?.[CONTENT_LIST_VALUE.TOPIC_ID];
      const topicTitle = isString(topicId)
        ? titleOf(topicTitles[topicId])
        : undefined;
      const aiMarks = row.values?.[CONTENT_LIST_VALUE.AI_SUGGESTED_FIELDS];

      return {
        id: row.id,
        type: row.type,
        title: titleOf(row.title),
        ...(row.language && { language }),
        ...contentRowStatus(row),
        languages: listRowLanguages(
          row,
          row.translationGroupId
            ? (rowsByGroup[row.translationGroupId] ?? [])
            : [],
          contentLanguages,
        ),
        missingLanguages: row.missingLanguages ?? [],
        updatedAt: row.updatedAt,
        createdAt: row.createdAt,
        updatedByName: row.updatedByName,
        values: row.values,
        href: documentHref(row.id),
        ...(topicTitle && { topicTitle }),
        ...(isArray(aiMarks) && hasLength(aiMarks) && { isToReview: true }),
      };
    }),
    [({ updatedAt }) => updatedAt.getTime(), 'desc'],
  );
};

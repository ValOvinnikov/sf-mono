import type { TContentDocumentStatus } from '@platform/constants/content-editor';
import { CONTENT_LIST_VALUE } from '@platform/constants/content-type-values';
import { contentDocumentStatus } from '@platform/utils/content-document-status/content-document-status';
import { contentTitleText } from '@platform/utils/content-document-title/content-document-title';
import { contentRowLanguage } from '@platform/utils/content-row-language/content-row-language';
import { storedMoment } from '@platform/utils/local-date-time/local-date-time';
import {
  LOCALE_ISO_CODES,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { TContentDocumentListRow } from '@shinefold/db/queries/content-documents/content-document-rows';
import type { TContentListRowWithValues } from '@shinefold/db/queries/content-documents/list-content-document-rows';
import { isString } from '@shinefold/utils/primitives';
import { groupByProp, isDefined, sortBy } from 'remeda';

type TListDetails = Pick<
  TContentListRowWithValues,
  'createdAt' | 'updatedByName' | 'values'
>;

export type TContentListRow = {
  id: string;
  type: string;
  title: TMaybeUndefined<string>;
  status: TContentDocumentStatus;
  languages: TLocaleIsoCode[];
  updatedAt: Date;
  href: string;
  publishedAt?: Date;
  topicTitle?: string;
} & Partial<TListDetails>;

export type TContentListLanguages = {
  defaultLanguage: TLocaleIsoCode;
  languages: readonly TLocaleIsoCode[];
};

type TListableRow = TContentDocumentListRow &
  Pick<TContentListRowWithValues, 'missingLanguages'> &
  Partial<TListDetails>;

export const listRowLanguages = (
  row: TListableRow,
  groupRows: readonly TListableRow[],
  { languages }: TContentListLanguages,
): TLocaleIsoCode[] => {
  if (!row.language) {
    const missing = row.missingLanguages ?? [];
    return languages.filter((language) => !missing.includes(language));
  }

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

  return sortBy(
    rows.map((row) => {
      const language = contentRowLanguage(
        row.language,
        contentLanguages.defaultLanguage,
      );
      const publishedAt = storedMoment(
        row.values?.[CONTENT_LIST_VALUE.PUBLISHED_AT],
      );
      const topicId = row.values?.[CONTENT_LIST_VALUE.TOPIC_ID];
      const topicTitle = isString(topicId)
        ? contentTitleText(topicTitles[topicId], language)
        : undefined;

      return {
        id: row.id,
        type: row.type,
        title: contentTitleText(row.title, language),
        status: contentDocumentStatus({ ...row, publishedAt }),
        languages: listRowLanguages(
          row,
          row.translationGroupId
            ? (rowsByGroup[row.translationGroupId] ?? [])
            : [],
          contentLanguages,
        ),
        updatedAt: row.updatedAt,
        createdAt: row.createdAt,
        updatedByName: row.updatedByName,
        values: row.values,
        href: documentHref(row.id),
        ...(publishedAt && { publishedAt }),
        ...(topicTitle && { topicTitle }),
      };
    }),
    [({ updatedAt }) => updatedAt.getTime(), 'desc'],
  );
};

import type { TContentDocumentStatus } from '@platform/constants/content-editor';
import {
  ADDED_PAGE_TYPE,
  LOCKED_PAGE_TYPE,
} from '@platform/constants/page-tree';
import {
  type TContentListLanguages,
  toContentListRows,
} from '@platform/utils/content-list-row/content-list-row';
import { pageRowsInLanguage } from '@platform/utils/page-rows-in-language/page-rows-in-language';
import {
  buildAddedForest,
  type TPageTreeInput,
} from '@platform/utils/page-tree-forest/page-tree-forest';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { pageHref } from '@shinefold/config/routes';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import type { TPageListRow } from '@shinefold/db/queries/content-documents/list-page-rows';
import { hasArrayGotMultipleItems } from '@shinefold/utils/primitives';
import { groupBy, indexBy, mapToObj, sortBy } from 'remeda';

export type TPageTreeRow = {
  id: string;
  type: string;
  title: TMaybeUndefined<string>;
  href: string;
  address: TMaybeUndefined<string>;
  status: TContentDocumentStatus;
  languages: TLocaleIsoCode[];
  language: string;
  revision: number;
  parentId: TMaybeNull<string>;
  isGuide: boolean;
  children: TPageTreeRow[];
};

export type TPageTree = {
  site: TPageTreeRow[];
  added: TPageTreeRow[];
  legal: TPageTreeRow[];
  isMultilingual: boolean;
};

type TFixedRow = { type: string; childType?: string };

const SITE_ROWS: readonly TFixedRow[] = [
  { type: 'page_home' },
  { type: 'page_postIndex' },
  { type: 'page_topicIndex', childType: 'page_topic' },
  { type: 'page_tagIndex', childType: 'page_tag' },
];

const LEGAL_ROWS: readonly TFixedRow[] = [
  { type: 'page_privacyIndex', childType: 'page_privacyDocument' },
  { type: 'page_legalIndex', childType: 'page_legalDocument' },
  { type: LOCKED_PAGE_TYPE },
];

const byTitle = (rows: readonly TPageTreeRow[]): TPageTreeRow[] =>
  sortBy(rows, ({ title }) => title ?? '');

export const buildPageTree = (
  pageRows: readonly TPageListRow[],
  contentLanguages: TContentListLanguages,
  documentHref: (id: string) => string,
  shownLanguage: TLocaleIsoCode = contentLanguages.defaultLanguage,
): TPageTree => {
  const listRowsById = indexBy(
    toContentListRows(
      pageRows.map((row) => ({ ...row, missingLanguages: undefined })),
      contentLanguages,
      documentHref,
    ),
    ({ id }) => id,
  );
  const inputs: TPageTreeInput[] = pageRowsInLanguage(pageRows, {
    defaultLanguage: contentLanguages.defaultLanguage,
    shownLanguage,
  }).flatMap((row) => {
    const listRow = listRowsById[row.id];
    if (!listRow) return [];

    return [
      {
        ...listRow,
        language: shownLanguage,
        revision: row.revision,
        parentId: row.parentId ?? null,
        isGuide: row.hasSectionNavigation,
        slug: row.slug,
      },
    ];
  });
  const orderRanks = mapToObj(pageRows, ({ id, orderRank }) => [id, orderRank]);
  const byType = groupBy(inputs, ({ type }) => type);
  const toRow = ({ slug, ...row }: TPageTreeInput): TPageTreeRow => ({
    ...row,
    address: pageHref(row.type, slug),
    children: [],
  });
  const fixedRows = (fixed: readonly TFixedRow[]): TPageTreeRow[] =>
    fixed.flatMap(({ type, childType }) =>
      (byType[type] ?? []).slice(0, 1).map((row) => ({
        ...toRow(row),
        children: childType
          ? byTitle((byType[childType] ?? []).map(toRow))
          : [],
      })),
    );
  const landing = byType[ADDED_PAGE_TYPE] ?? [];

  return {
    site: fixedRows(SITE_ROWS),
    added: buildAddedForest(
      landing,
      indexBy(landing, ({ id }) => id),
      orderRanks,
    ),
    legal: fixedRows(LEGAL_ROWS),
    isMultilingual: hasArrayGotMultipleItems(contentLanguages.languages),
  };
};

export type TPageTreeTarget = {
  tenantId: string;
  listPath: string;
  isArchived: boolean;
};

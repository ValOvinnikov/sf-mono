import 'server-only';

import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { documentTitlePathsByType } from '@platform/server/content-editor/list-content-rows';
import { contentTitleText } from '@platform/utils/content-document-title/content-document-title';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { ACTION_OUTCOME } from '@shinefold/config';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import type {
  TContentDocumentListRow,
  TContentDocumentUses,
} from '@shinefold/db/queries/content-documents';
import { hasArrayGotItems, isOneOf } from '@shinefold/utils/primitives';
import { groupBy, sortBy, values } from 'remeda';

import type { TPublishSetCheck } from './publish-document-set';
import type {
  TPublishDocumentSet,
  TSharedChange,
  TSharedChangePage,
} from './publish-set-types';

const SECTION_HOLDER_TYPES = [
  ...CONTENT_SECTION_EDITORS[CONTENT_SECTION.PAGES].types,
  ...CONTENT_SECTION_EDITORS[CONTENT_SECTION.POSTS].types,
];

type TSharedChangeLookup = {
  tenant: Pick<TPlatformTenant, 'id' | 'locale'>;
  set: TPublishDocumentSet;
};

const toPage = (
  rows: readonly TContentDocumentListRow[],
  { locale }: TSharedChangeLookup['tenant'],
): TSharedChangePage[] => {
  const [row] = sortBy(rows, ({ language }) =>
    !language || language === locale ? 0 : 1,
  );

  return row
    ? [
        {
          id: row.id,
          type: row.type,
          title: contentTitleText(row.title, locale),
        },
      ]
    : [];
};

const otherPages = (
  { referrers, templatePages }: TContentDocumentUses,
  ownIds: ReadonlySet<string>,
  tenant: TSharedChangeLookup['tenant'],
): TSharedChangePage[] => {
  const rows = [...referrers, ...templatePages].filter(
    ({ id, type }) => isOneOf(SECTION_HOLDER_TYPES, type) && !ownIds.has(id),
  );

  return values(
    groupBy(rows, ({ id, translationGroupId }) => translationGroupId ?? id),
  ).flatMap((group) => toPage(group, tenant));
};

export const findSharedChanges = async ({
  tenant,
  set: { root, members },
}: TSharedChangeLookup): Promise<TSharedChange[]> => {
  if (!hasArrayGotItems(members)) return [];

  const [uses, translations] = await Promise.all([
    queries.contentDocuments.listContentDocumentUses(
      tenant.id,
      members.map(({ id }) => id),
      CONTENT_COPY.PUBLISHED,
      documentTitlePathsByType(SECTION_HOLDER_TYPES),
    ),
    queries.contentDocuments.listContentDocumentTranslations(
      tenant.id,
      root.id,
    ),
  ]);
  const ownIds = new Set([root.id, ...translations.map(({ id }) => id)]);

  return members.flatMap(({ id, title, document: { _type: type } }) => {
    const pages = uses[id] ? otherPages(uses[id], ownIds, tenant) : [];

    return hasArrayGotItems(pages) ? [{ id, type, title, pages }] : [];
  });
};

export const sharedChangesCheck =
  (tenant: TSharedChangeLookup['tenant']): TPublishSetCheck =>
  async (set) => {
    const sharedChanges = await findSharedChanges({ tenant, set });

    return hasArrayGotItems(sharedChanges)
      ? {
          outcome: ACTION_OUTCOME.REFUSED,
          reason: CONTENT_PUBLISH_REFUSAL.SHARED_CHANGES,
          sharedChanges,
        }
      : undefined;
  };

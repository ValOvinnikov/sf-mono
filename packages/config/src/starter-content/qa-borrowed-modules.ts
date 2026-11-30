import { collectReferenceIds } from '@shinefold/utils/sanity-document-id';
import { indexBy, isDefined } from 'remeda';

import { SITE_TYPE } from '@shinefold/config/constants';

import { buildGrowthLayer } from './growth-layer';
import type { TStarterPlaceholderImageIds } from './growth-layer-shape';
import type { TQaDocumentUnion } from './qa-document';
import { QA_MODULE_PAGES } from './qa-module-page-list';
import { buildStarterDocuments } from './starter-content';

const BORROWED_SITE_TYPES = [
  SITE_TYPE.BUSINESS,
  SITE_TYPE.PRODUCT,
  SITE_TYPE.PORTFOLIO,
] as const;

const MODULE_PAGE_ROOT_IDS = QA_MODULE_PAGES.flatMap(({ hero, module }) =>
  [hero, module?.id].filter(isDefined),
);

type TBorrowedInput = {
  starter: Omit<Parameters<typeof buildStarterDocuments>[0], 'siteType'>;
  placeholderImages: TStarterPlaceholderImageIds;
};

function buildBorrowedPool({
  starter,
  placeholderImages,
}: TBorrowedInput): TQaDocumentUnion[] {
  const { locale } = starter;

  return BORROWED_SITE_TYPES.flatMap((siteType) => [
    ...buildStarterDocuments({ ...starter, siteType }),
    ...(buildGrowthLayer({ siteType, locale, placeholderImages })?.documents ??
      []),
  ]);
}

// Takes each module page's module from another site type's starter content, with every document it references, so the fixture tests the modules tenants are seeded with.
export function buildQaBorrowedModules({
  existingIds,
  ...input
}: TBorrowedInput & {
  existingIds: ReadonlySet<string>;
}): TQaDocumentUnion[] {
  const pool = indexBy(buildBorrowedPool(input), ({ _id }) => _id);
  const borrowed = new Map<string, TQaDocumentUnion>();
  const pending = MODULE_PAGE_ROOT_IDS.filter((id) => !existingIds.has(id));

  for (let id = pending.pop(); isDefined(id); id = pending.pop()) {
    const document = pool[id];
    if (!document || borrowed.has(id) || existingIds.has(id)) continue;
    borrowed.set(id, document);
    pending.push(...collectReferenceIds(document));
  }

  return [...borrowed.values()];
}

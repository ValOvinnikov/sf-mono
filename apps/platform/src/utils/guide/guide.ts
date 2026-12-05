import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';
import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { guideHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { findPageTrail } from '@platform/utils/page-tree-placement/page-tree-placement';
import { isUntranslatedPage } from '@platform/utils/untranslated-page-tree/untranslated-page-tree';
import type { TMaybeUndefined } from '@shinefold/config/types';

const UNPUBLISHED_CHANGES: readonly TContentDocumentStatus[] = [
  CONTENT_DOCUMENT_STATUS.DRAFT,
  CONTENT_DOCUMENT_STATUS.CHANGED,
];

export const guidePages = ({ children }: TPageTreeRow): TPageTreeRow[] =>
  children
    .flatMap((chapter) => [chapter, ...chapter.children])
    .filter((page) => !isUntranslatedPage(page));

const hasUnpublishedChanges = ({ status }: TPageTreeRow) =>
  UNPUBLISHED_CHANGES.includes(status);

export const changedGuidePages = (guide: TPageTreeRow): TPageTreeRow[] =>
  [guide, ...guidePages(guide)].filter(hasUnpublishedChanges);

export const guideStatus = (guide: TPageTreeRow): TContentDocumentStatus =>
  guide.status !== CONTENT_DOCUMENT_STATUS.DRAFT &&
  guidePages(guide).some(hasUnpublishedChanges)
    ? CONTENT_DOCUMENT_STATUS.CHANGED
    : guide.status;

export const isGuideTop = (row: TPageTreeRow) =>
  row.isGuide && row.type === ADDED_PAGE_TYPE;

export const findGuideOf = (
  forest: readonly TPageTreeRow[],
  pageId: string,
): TMaybeUndefined<TPageTreeRow> =>
  findPageTrail(forest, pageId)?.find(isGuideTop);

export const asGuideRow = (
  guide: TPageTreeRow,
  pagesPath: string,
): TPageTreeRow => ({
  ...guide,
  href: guideHref(pagesPath, guide.id),
  status: guideStatus(guide),
  children: [],
});

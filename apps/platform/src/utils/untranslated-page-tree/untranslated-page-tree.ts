import type {
  TPageTree,
  TPageTreeRow,
} from '@platform/utils/page-tree/page-tree';
import { siblingRows } from '@platform/utils/page-tree-placement/page-tree-placement';
import type { TMaybeNull } from '@shinefold/config/types';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { mapValues, sumBy } from 'remeda';

export const isUntranslatedPage = ({ missingLanguages }: TPageTreeRow) =>
  hasArrayGotItems(missingLanguages);

const shownChildren = (row: TPageTreeRow) => (row.isGuide ? [] : row.children);

const keepUntranslated = (rows: readonly TPageTreeRow[]): TPageTreeRow[] =>
  rows.flatMap((row) => {
    const children = keepUntranslated(shownChildren(row));

    return isUntranslatedPage(row) || hasArrayGotItems(children)
      ? [{ ...row, children }]
      : [];
  });

const countUntranslated = (rows: readonly TPageTreeRow[]): number =>
  sumBy(
    rows,
    (row) =>
      Number(isUntranslatedPage(row)) + countUntranslated(shownChildren(row)),
  );

export const untranslatedPageTree = (tree: TPageTree): TPageTree =>
  mapValues(tree, keepUntranslated);

export const countUntranslatedPages = ({
  site,
  added,
  legal,
}: TPageTree): number => sumBy([site, added, legal], countUntranslated);

export const translatedSiblingOrder = (
  forest: readonly TPageTreeRow[],
  parentId: TMaybeNull<string>,
  orderedIds: readonly string[],
) => {
  const translated = siblingRows(forest, parentId).filter(
    (row) => !isUntranslatedPage(row),
  );
  const [first] = translated;

  return (
    first && {
      language: first.language,
      pageIds: orderedIds.filter((id) =>
        translated.some((row) => row.id === id),
      ),
    }
  );
};

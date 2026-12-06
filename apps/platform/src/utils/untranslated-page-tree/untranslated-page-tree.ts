import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { siblingRows } from '@platform/utils/page-tree-placement/page-tree-placement';
import type { TMaybeNull } from '@shinefold/config/types';
import { hasArrayGotItems } from '@shinefold/utils/primitives';

export const isUntranslatedPage = ({ missingLanguages }: TPageTreeRow) =>
  hasArrayGotItems(missingLanguages);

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

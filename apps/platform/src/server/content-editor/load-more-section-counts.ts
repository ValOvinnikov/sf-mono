import 'server-only';

import {
  CONTENT_SECTION,
  type TContentSection,
} from '@platform/constants/content-editor';
import { MORE_COUNTED_CONTENT_SECTIONS } from '@platform/constants/content-nav';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { loadContentTrashCount } from '@platform/server/content-editor/load-content-trash';
import { queries } from '@shinefold/db';
import { flatMap, mapToObj, sumBy } from 'remeda';

export type TMoreSectionCounts = Partial<Record<TContentSection, number>>;

const COUNTED_TYPES = flatMap(
  MORE_COUNTED_CONTENT_SECTIONS,
  (section) => CONTENT_SECTION_EDITORS[section].types,
);

export const loadMoreSectionCounts = async (
  tenantId: string,
): Promise<TMoreSectionCounts> => {
  const [countsByType, trashCount] = await Promise.all([
    queries.contentDocuments.countContentDocumentsByType(
      tenantId,
      COUNTED_TYPES,
    ),
    loadContentTrashCount(tenantId),
  ]);

  return {
    ...mapToObj(MORE_COUNTED_CONTENT_SECTIONS, (section) => [
      section,
      sumBy(
        CONTENT_SECTION_EDITORS[section].types,
        (type) => countsByType[type] ?? 0,
      ),
    ]),
    [CONTENT_SECTION.TRASH]: trashCount,
  };
};

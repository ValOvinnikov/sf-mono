import 'server-only';

import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import {
  LANDING_PARENT_FIELD,
  SECTION_NAVIGATION_FIELD,
} from '@shinefold/config/content-model/fields';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import type { TPageListRow } from '@shinefold/db/queries/content-documents/list-page-rows';
import { indexBy } from 'remeda';

const hasGuideAbove = (
  rows: readonly TPageListRow[],
  parentId: TMaybeUndefined<string>,
) => {
  const rowsById = indexBy(rows, ({ id }) => id);
  const visited = new Set<string>();
  let row = parentId ? rowsById[parentId] : undefined;

  while (row && !visited.has(row.id)) {
    if (row.hasSectionNavigation) return true;
    visited.add(row.id);
    row = row.parentId ? rowsById[row.parentId] : undefined;
  }

  return false;
};

const parentIdOf = (document: TContentDocument) =>
  readReferenceId(document[LANDING_PARENT_FIELD]);

export const makesNestedGuide = async (
  tenantId: string,
  stored: TContentDocument,
  document: TContentDocument,
) =>
  document[SECTION_NAVIGATION_FIELD] === true &&
  (stored[SECTION_NAVIGATION_FIELD] !== true ||
    parentIdOf(stored) !== parentIdOf(document)) &&
  hasGuideAbove(
    await queries.contentDocuments.listPageRows(tenantId),
    parentIdOf(document),
  );

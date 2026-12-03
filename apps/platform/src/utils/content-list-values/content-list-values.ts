import {
  CONTENT_SECTION_EDITORS,
  type TContentSectionEditor,
  type TEditableContentSection,
} from '@platform/constants/content-section-editors';
import { findContentType } from '@shinefold/config/content-model';
import { CONTENT_COPY } from '@shinefold/db/constants';
import type { TContentListValue } from '@shinefold/db/queries/content-documents/list-content-document-rows/list-content-document-rows';
import { mapToObj } from 'remeda';

const typeFieldNames = (type: string): string[] => {
  const contentType = findContentType(type);

  return contentType && 'fields' in contentType
    ? contentType.fields.map(({ name }) => name)
    : [];
};

export const contentListValuesByType = (
  section: TEditableContentSection,
): Record<string, Record<string, TContentListValue>> => {
  const { types, hasListValues }: TContentSectionEditor =
    CONTENT_SECTION_EDITORS[section];

  if (!hasListValues) return {};

  return mapToObj(types, (type) => [
    type,
    mapToObj(typeFieldNames(type), (name) => [
      name,
      { path: name, copy: CONTENT_COPY.DRAFT },
    ]),
  ]);
};

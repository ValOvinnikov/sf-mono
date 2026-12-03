import {
  CONTENT_SECTION_EDITORS,
  type TContentSectionEditor,
  type TEditableContentSection,
} from '@platform/constants/content-section-editors';
import { CONTENT_LIST_VALUES_BY_TYPE } from '@platform/constants/content-type-values';
import { findContentType } from '@shinefold/config/content-model';
import { CONTENT_COPY } from '@shinefold/db/constants';
import type { TContentListValue } from '@shinefold/db/queries/content-documents/list-content-document-rows/list-content-document-rows';
import { isDefined, mapToObj } from 'remeda';

const typeFieldNames = (type: string): string[] => {
  const contentType = findContentType(type);

  return contentType && 'fields' in contentType
    ? contentType.fields.map(({ name }) => name)
    : [];
};

const fieldValues = (type: string): Record<string, TContentListValue> =>
  mapToObj(typeFieldNames(type), (name) => [
    name,
    { path: name, copy: CONTENT_COPY.DRAFT },
  ]);

export const contentListValuesByType = (
  section: TEditableContentSection,
): Record<string, Record<string, TContentListValue>> => {
  const { types, hasListValues }: TContentSectionEditor =
    CONTENT_SECTION_EDITORS[section];

  return mapToObj(
    types.filter(
      (type) => hasListValues || isDefined(CONTENT_LIST_VALUES_BY_TYPE[type]),
    ),
    (type) => [
      type,
      {
        ...(hasListValues ? fieldValues(type) : {}),
        ...CONTENT_LIST_VALUES_BY_TYPE[type],
      },
    ],
  );
};

import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import {
  MODULES_FIELD,
  TAXONOMY_INDEXES,
  TAXONOMY_KIND_FIELD,
  TAXONOMY_LIST_FIELD,
  TAXONOMY_LIST_MODULE_TYPE,
} from '@shinefold/config/content-model/fields';
import type { TContentPath } from '@shinefold/config/content-model/format';
import type { TContentDocument } from '@shinefold/config/types';
import type { TContentRuleProblem } from '@shinefold/db/queries/content-rules/content-rule-check';
import { getCurrentDocument } from '@shinefold/db/queries/content-rules/current-documents';
import { readReferenceId } from '@shinefold/db/queries/content-rules/document-fields';
import { isPlainObject, isString } from '@shinefold/utils/primitives';

type TListLocation = { id: string; path: TContentPath };

function collectModuleLocations(document: TContentDocument): TListLocation[] {
  const modules = document[MODULES_FIELD];

  return (Array.isArray(modules) ? modules : []).flatMap((module, index) => {
    const id = readReferenceId(module);

    if (
      !isPlainObject(module) ||
      module['_type'] !== TAXONOMY_LIST_MODULE_TYPE ||
      !id
    ) {
      return [];
    }

    const key = module['_key'];

    return [
      {
        id,
        path: [MODULES_FIELD, isString(key) && key ? { _key: key } : index],
      },
    ];
  });
}

function collectListLocations(document: TContentDocument): TListLocation[] {
  const legacyId = readReferenceId(document[TAXONOMY_LIST_FIELD]);
  const moduleLocations = collectModuleLocations(document);

  return legacyId
    ? [{ id: legacyId, path: [TAXONOMY_LIST_FIELD] }, ...moduleLocations]
    : moduleLocations;
}

export async function validateTaxonomyListMatchesKind(
  tenantId: string,
  document: TContentDocument,
): Promise<TContentRuleProblem[]> {
  const kind = TAXONOMY_INDEXES.find(
    ({ type }) => type === document._type,
  )?.kind;

  if (!kind) return [];

  const locations = collectListLocations(document);
  const lists = await Promise.all(
    locations.map(({ id }) => getCurrentDocument(tenantId, id)),
  );

  return locations.flatMap(({ path }, index) => {
    const listKind = lists[index]?.[TAXONOMY_KIND_FIELD];

    return isString(listKind) && listKind && listKind !== kind
      ? [
          {
            path,
            code: CONTENT_LOOKUP_RULE.TAXONOMY_LIST_MATCHES_KIND,
            params: { kind, listKind },
          },
        ]
      : [];
  });
}

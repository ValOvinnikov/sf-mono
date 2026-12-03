import 'server-only';

import { listContentRows } from '@platform/server/content-editor/list-content-rows';
import { contentTitleText } from '@platform/utils/content-document-title/content-document-title';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { referenceTargetTypes } from '@platform/utils/reference-targets/reference-targets';
import {
  readReferenceId,
  readReferenceMembers,
} from '@platform/utils/reference-value/reference-value';
import { HERO_FIELD, MODULES_FIELD } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { indexBy, isDefined } from 'remeda';

type TTemplateSection = {
  id: string;
  type: string;
  title: TMaybeUndefined<string>;
  isChanged: boolean;
};

export type TTemplateSections = {
  hero: TMaybeUndefined<TTemplateSection>;
  modules: TTemplateSection[];
};

export const loadTemplateSections = async (
  { id: tenantId, locale }: Pick<TPlatformTenant, 'id' | 'locale'>,
  templateId: string,
): Promise<TMaybeUndefined<TTemplateSections>> => {
  const entry = await queries.contentDocuments.getContentDocument(
    tenantId,
    templateId,
    CONTENT_COPY.DRAFT,
  );

  if (!entry) {
    return undefined;
  }

  const { document } = entry;
  const rows = await listContentRows(
    tenantId,
    referenceTargetTypes(document._type),
  );
  const rowsById = indexBy(rows, ({ id }) => id);
  const toSection = (
    id: TMaybeUndefined<string>,
  ): TMaybeUndefined<TTemplateSection> => {
    const row = id ? rowsById[id] : undefined;

    return (
      row && {
        id: row.id,
        type: row.type,
        title: contentTitleText(row.title, locale),
        isChanged: row.hasDraft,
      }
    );
  };

  return {
    hero: toSection(readReferenceId(document[HERO_FIELD])),
    modules: readReferenceMembers(document[MODULES_FIELD])
      .map((member) => toSection(readReferenceId(member)))
      .filter(isDefined),
  };
};

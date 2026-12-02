import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config';
import type { TTenantContentContext } from '@shinefold/service';
import { resolveReferencingModuleTags } from '@web/server/revalidate/resolve-referencing-module-tags/resolve-referencing-module-tags';

export type TBuildRevalidatedTagsInput = {
  baseTags: string[];
  type: string;
  id: string;
  tenantId: TMaybeUndefined<string>;
  cacheScope: TMaybeNull<string>;
  tenant: TMaybeUndefined<TTenantContentContext>;
};

export const buildRevalidatedTags = async ({
  baseTags,
  type,
  id,
  tenantId,
  cacheScope,
  tenant,
}: TBuildRevalidatedTagsInput): Promise<string[]> => {
  const moduleTags =
    tenantId && tenant
      ? await resolveReferencingModuleTags({ type, id, tenantId, tenant })
      : [];

  const allTags = [...baseTags, ...moduleTags];
  return cacheScope
    ? [...allTags, ...allTags.map((tag) => `t:${cacheScope}:${tag}`)]
    : allTags;
};

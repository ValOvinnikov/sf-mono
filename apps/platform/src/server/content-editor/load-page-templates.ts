import 'server-only';

import {
  loadTemplateKinds,
  type TTemplateChoice,
} from '@platform/server/content-editor/load-template-kinds';
import {
  loadTemplateSections,
  type TTemplateSections,
} from '@platform/server/content-editor/load-template-sections';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { templateTypeOf } from '@platform/utils/template-type-of/template-type-of';
import type { TTemplateType } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { zip } from 'remeda';

type TPageTemplate = TTemplateChoice & {
  sections: TMaybeUndefined<TTemplateSections>;
};

export type TPageTemplatesOfKind = {
  type: TTemplateType;
  templates: TPageTemplate[];
};

export const loadPageTemplates = async (
  tenant: TPlatformTenant,
  pageType: string,
): Promise<TMaybeUndefined<TPageTemplatesOfKind>> => {
  const templateType = templateTypeOf(pageType);

  if (!templateType) {
    return undefined;
  }

  const { kinds } = await loadTemplateKinds(tenant);
  const kind = kinds.find(({ type }) => type === templateType);

  if (!kind) {
    return undefined;
  }

  const sections = await Promise.all(
    kind.templates.map(({ id }) => loadTemplateSections(tenant, id)),
  );

  return {
    type: kind.type,
    templates: zip(kind.templates, sections).map(([choice, ofChoice]) => ({
      ...choice,
      sections: ofChoice,
    })),
  };
};

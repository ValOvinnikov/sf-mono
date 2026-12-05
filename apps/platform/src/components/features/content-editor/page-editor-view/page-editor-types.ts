import type { TTemplateKindType } from '@platform/constants/template-kinds';
import type { TSharedChangePage } from '@platform/server/content/publish-set/publish-set-types';
import type { TPageTemplateChoice } from '@platform/server/content-editor/load-page-templates';

export type TPageTemplateOption = TPageTemplateChoice & {
  editHref: string;
  hasHero: boolean;
};

export type TPageTemplates = {
  type: TTemplateKindType;
  options: readonly TPageTemplateOption[];
  listPath: string;
};

export type TModulePages = Record<string, TSharedChangePage[]>;

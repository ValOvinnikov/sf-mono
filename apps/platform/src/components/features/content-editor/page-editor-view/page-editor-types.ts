import type { TTemplateKindType } from '@platform/constants/template-kinds';
import type { TPageTemplateChoice } from '@platform/server/content-editor/load-page-templates';

import type { TTemplateModulePages } from './template-module-pages';

export type TPageTemplateOption = TPageTemplateChoice & { editHref: string };

export type TPageTemplates = {
  type: TTemplateKindType;
  options: readonly TPageTemplateOption[];
  listPath: string;
};

export type TModulePages = TTemplateModulePages['modulePages'];

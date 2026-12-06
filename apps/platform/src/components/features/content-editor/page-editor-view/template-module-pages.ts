import type { TSharedChangePage } from '@platform/server/content/publish-set/publish-set-types';

export type TTemplateModulePages = {
  moduleUses: Record<string, number>;
  modulePages: Record<string, TSharedChangePage[]>;
};

export const NO_TEMPLATE_MODULE_PAGES: TTemplateModulePages = {
  moduleUses: {},
  modulePages: {},
};

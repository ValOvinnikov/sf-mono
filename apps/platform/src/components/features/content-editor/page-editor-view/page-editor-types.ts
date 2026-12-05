import type { TTemplateKindType } from '@platform/constants/template-kinds';
import type { TPageTemplateChoice } from '@platform/server/content-editor/load-page-templates';
import type { ReactNode } from 'react';

export type TPageTemplateOption = TPageTemplateChoice & {
  editHref: string;
  hasHero: boolean;
  sectionsCard: ReactNode;
};

export type TPageTemplates = {
  type: TTemplateKindType;
  options: readonly TPageTemplateOption[];
  listPath: string;
};

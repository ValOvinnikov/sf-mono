import type { TPageTemplateChoice } from '@platform/server/content-editor/load-page-templates';
import type { TTemplateType } from '@shinefold/config/content-model';
import type { ReactNode } from 'react';

export type TPageTemplateOption = TPageTemplateChoice & {
  editHref: string;
  hasHero: boolean;
  sectionsCard: ReactNode;
};

export type TPageTemplates = {
  type: TTemplateType;
  options: readonly TPageTemplateOption[];
  listPath: string;
};

import type { TTemplateChoice } from '@platform/server/content-editor/load-template-kinds';
import type { TTemplateType } from '@shinefold/config/content-model';
import type { ReactNode } from 'react';

export type TPageTemplateOption = TTemplateChoice & {
  editHref: string;
  hasHero: boolean;
  sectionsCard: ReactNode;
};

export type TPageTemplates = {
  type: TTemplateType;
  options: readonly TPageTemplateOption[];
  listPath: string;
};

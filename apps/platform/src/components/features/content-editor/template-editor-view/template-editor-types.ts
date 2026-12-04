import type { TTemplateKindType } from '@platform/constants/content-section-editors';
import type { TSharedChangePage } from '@platform/server/content/publish-set/publish-set-types';
import type { TTemplateChoice } from '@platform/server/content-editor/load-template-kinds';

export type TTemplateKindTab = { type: TTemplateKindType; href: string };

export type TTemplateOption = TTemplateChoice & { href: string };

export type TTemplateSamplePage = TSharedChangePage;

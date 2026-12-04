import type { TSharedChangePage } from '@platform/server/content/publish-set/publish-set-types';
import type { TTemplateChoice } from '@platform/server/content-editor/load-template-kinds';
import type { TColorMode } from '@shinefold/config';
import type { TTemplateType } from '@shinefold/config/content-model';

export type TTemplateKindTab = { type: TTemplateType; href: string };

export type TTemplateOption = TTemplateChoice & { href: string };

type TTemplateSamplePage = TSharedChangePage;

export type TTemplatePreview = {
  samplePages: readonly TTemplateSamplePage[];
  siteColorMode: TColorMode;
};

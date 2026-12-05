import type { TContentEditorHeading } from '@platform/components/features/content-editor/content-editor-view/content-editor-heading';
import type { TTemplatePage } from '@platform/components/features/content-editor/template-editor-view/template-editor-types';
import type { TSharedChangePage } from '@platform/server/content/publish-set/publish-set-types';
import {
  documentEditorHref,
  type TContentSectionPath,
} from '@platform/utils/content-editor-routes/content-editor-routes';
import { withContentLanguageParam } from '@platform/utils/content-language-param/content-language-param';
import type { TLooseTranslator } from '@platform/utils/loose-translator/loose-translator';
import type { TLocaleBcp47Tag } from '@shinefold/config/constants';
import type { TTemplateType } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';

export const templateEditorHeading = (
  t: TLooseTranslator,
  kind: TTemplateType,
  useCount: number,
): TContentEditorHeading => ({
  badge: t('template'),
  description: t('headingDescription', {
    count: useCount,
    kind: t(`kinds.${kind}.one`),
    kindPlural: t(`kinds.${kind}.other`),
  }),
});

export const templatePageLinks = (
  pages: readonly TSharedChangePage[],
  sectionPath: TContentSectionPath,
  languageTag: TMaybeUndefined<TLocaleBcp47Tag>,
): TTemplatePage[] =>
  pages.map((page) => {
    const href = documentEditorHref(sectionPath, page);

    return {
      ...page,
      href: href && withContentLanguageParam(href, languageTag),
    };
  });

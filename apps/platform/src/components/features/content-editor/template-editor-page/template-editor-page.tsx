import {
  ContentEditorView,
  type TContentEditorViewProps,
} from '@platform/components/features/content-editor/content-editor-view/content-editor-view';
import { TemplateEditorView } from '@platform/components/features/content-editor/template-editor-view';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { TEMPLATE_KIND_TYPES } from '@platform/constants/template-kinds';
import { bindModuleSectionActions } from '@platform/server/content-editor/bind-module-section-actions';
import { loadTemplateEditor } from '@platform/server/content-editor/load-template-editor';
import {
  contentEditorHref,
  contentSectionPathOf,
} from '@platform/utils/content-editor-routes/content-editor-routes';
import { contentSectionOfType } from '@platform/utils/content-editor-section/content-editor-section';
import { withContentLanguageParam } from '@platform/utils/content-language-param/content-language-param';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TLocaleBcp47Tag } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

type TTemplateEditorPageProps = {
  tenant: TPlatformTenant;
  section: TEditableContentSection;
  documentId: string;
  listPath: string;
  languageTag: TMaybeUndefined<TLocaleBcp47Tag>;
  viewProps: TContentEditorViewProps;
  previewHrefOf: (documentId: string) => string;
};

export const TemplateEditorPage = async ({
  tenant,
  section,
  documentId,
  listPath,
  languageTag,
  viewProps,
  previewHrefOf,
}: TTemplateEditorPageProps) => {
  const { id } = tenant;
  const { loaded, links } = viewProps;
  const kind = TEMPLATE_KIND_TYPES.find(
    (type) => type === loaded.document._type,
  );
  if (!kind) notFound();

  const [{ pages, moduleUses, siteColorMode }, t] = await Promise.all([
    loadTemplateEditor(tenant, loaded.document),
    getTranslations('templateEditor'),
  ]);
  const sectionPath = contentSectionPathOf(listPath);
  const [firstPage] = pages;

  const {
    publishSet: { publish },
    inPlaceActions,
    pickerActions,
  } = bindModuleSectionActions(id, section, documentId);

  return (
    <ContentEditorView
      {...viewProps}
      hasPreviewPane={true}
      links={{
        ...links,
        heading: {
          badge: t('template'),
          description: t('headingDescription', {
            count: pages.length,
            kind: t(`kinds.${kind}.one`),
            kindPlural: t(`kinds.${kind}.other`),
          }),
        },
        preview: firstPage ? previewHrefOf(firstPage.id) : links.preview,
      }}
      actions={{
        ...viewProps.actions,
        publishSet: { publish },
      }}
    >
      <TemplateEditorView
        kind={kind}
        pages={pages.map((page) => {
          const pageSection = contentSectionOfType(page.type);

          return {
            ...page,
            href:
              pageSection &&
              withContentLanguageParam(
                contentEditorHref(sectionPath, pageSection, page.id),
                languageTag,
              ),
          };
        })}
        siteColorMode={siteColorMode}
        sections={{ moduleUses, inPlaceActions, pickerActions }}
      />
    </ContentEditorView>
  );
};

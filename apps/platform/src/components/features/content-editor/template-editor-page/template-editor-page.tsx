import {
  ContentEditorView,
  type TContentEditorViewProps,
} from '@platform/components/features/content-editor/content-editor-view/content-editor-view';
import { TemplateEditorView } from '@platform/components/features/content-editor/template-editor-view';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { TEMPLATE_KIND_TYPES } from '@platform/constants/template-kinds';
import { bindModuleSectionActions } from '@platform/server/content-editor/bind-module-section-actions';
import { loadTemplateEditor } from '@platform/server/content-editor/load-template-editor';
import { contentDocumentHref } from '@platform/utils/content-editor-routes/content-editor-routes';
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

  const [{ kinds, templates, samplePages, moduleUses, siteColorMode }, t] =
    await Promise.all([
      loadTemplateEditor(tenant, loaded.document),
      getTranslations('templateEditor'),
    ]);
  const hrefOf = (templateId: string) =>
    withContentLanguageParam(
      contentDocumentHref(listPath, templateId),
      languageTag,
    );
  const [firstSample] = samplePages;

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
          title: t('title'),
          description: t('description'),
          crumb: t(`kinds.${kind}.name`),
        },
        preview: firstSample ? previewHrefOf(firstSample.id) : links.preview,
      }}
      actions={{
        ...viewProps.actions,
        publishSet: { publish },
      }}
    >
      <TemplateEditorView
        kind={kind}
        tabs={kinds.flatMap(({ type, templates: [first] }) =>
          first
            ? [
                {
                  type,
                  href: hrefOf(type === kind ? documentId : first.id),
                },
              ]
            : [],
        )}
        templates={templates.map((template) => ({
          ...template,
          href: hrefOf(template.id),
        }))}
        preview={{ samplePages, siteColorMode }}
        sections={{ moduleUses, inPlaceActions, pickerActions }}
      />
    </ContentEditorView>
  );
};

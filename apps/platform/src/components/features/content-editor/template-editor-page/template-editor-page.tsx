import {
  ContentEditorView,
  type TContentEditorViewProps,
} from '@platform/components/features/content-editor/content-editor-view/content-editor-view';
import { TemplateEditorView } from '@platform/components/features/content-editor/template-editor-view';
import {
  TEMPLATE_KIND_TYPES,
  type TEditableContentSection,
} from '@platform/constants/content-section-editors';
import { publishWithSectionsAction } from '@platform/server/content/publish-with-sections-action';
import { bindSectionEditorActions } from '@platform/server/content-editor/bind-section-editor-actions';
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

  const { inPlaceActions, pickerActions } = bindSectionEditorActions(
    id,
    section,
  );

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
        publishSet: {
          publish: publishWithSectionsAction.bind(
            null,
            id,
            section,
            documentId,
          ),
        },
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
        moduleUses={moduleUses}
        preview={{ samplePages, siteColorMode }}
        actions={{ inPlace: inPlaceActions, picker: pickerActions }}
      />
    </ContentEditorView>
  );
};

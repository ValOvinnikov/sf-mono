import {
  ContentEditorView,
  type TContentEditorViewProps,
} from '@platform/components/features/content-editor/content-editor-view';
import { PageEditorView } from '@platform/components/features/content-editor/page-editor-view';
import { TemplateSectionsCard } from '@platform/components/features/content-editor/template-sections-card';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { loadContentDocumentAction } from '@platform/server/content/load-content-document-action';
import { saveContentDraftAction } from '@platform/server/content/save-content-draft-action';
import { loadPageEditor } from '@platform/server/content-editor/load-page-editor';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { getTranslations } from 'next-intl/server';

type TPageEditorPageProps = {
  tenant: TPlatformTenant;
  section: TEditableContentSection;
  viewProps: TContentEditorViewProps;
};

export const PageEditorPage = async ({
  tenant,
  section,
  viewProps,
}: TPageEditorPageProps) => {
  const { loaded, setup } = viewProps;
  const [
    { moduleUses, pageAddresses, hasTemplate, templateSections, siteColorMode },
    t,
  ] = await Promise.all([
    loadPageEditor(tenant, loaded.document),
    getTranslations('pageEditor'),
  ]);

  return (
    <ContentEditorView
      {...viewProps}
      setup={{ ...setup, site: { ...setup.site, pageAddresses } }}
      hasPreviewPane={true}
    >
      <PageEditorView
        hasTemplateHero={Boolean(templateSections?.hero)}
        moduleUses={moduleUses}
        siteColorMode={siteColorMode}
        inPlaceActions={{
          loadDocument: loadContentDocumentAction.bind(
            null,
            tenant.id,
            section,
          ),
          saveDraft: saveContentDraftAction.bind(null, tenant.id, section),
        }}
        templateSections={
          hasTemplate && (
            <TemplateSectionsCard
              sections={templateSections}
              placement={t('templatePlacement')}
            />
          )
        }
      />
    </ContentEditorView>
  );
};

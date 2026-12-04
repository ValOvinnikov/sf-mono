import {
  ContentEditorView,
  type TContentEditorViewProps,
} from '@platform/components/features/content-editor/content-editor-view/content-editor-view';
import { GuideCard } from '@platform/components/features/content-editor/guide-card';
import { PageEditorView } from '@platform/components/features/content-editor/page-editor-view';
import { TemplateSectionsCard } from '@platform/components/features/content-editor/template-sections-card';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { copySectionsForPageAction } from '@platform/server/content/copy-sections-for-page-action';
import { createModuleAction } from '@platform/server/content/create-module-action';
import { listLibraryModulesAction } from '@platform/server/content/list-library-modules-action';
import { loadContentDocumentAction } from '@platform/server/content/load-content-document-action';
import { publishWithSectionsAction } from '@platform/server/content/publish-with-sections-action';
import { saveContentDraftAction } from '@platform/server/content/save-content-draft-action';
import { loadPageEditor } from '@platform/server/content-editor/load-page-editor';
import { guideHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import { withContentLanguageParam } from '@platform/utils/content-language-param/content-language-param';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TLocaleBcp47Tag } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { getTranslations } from 'next-intl/server';

type TPageEditorPageProps = {
  tenant: TPlatformTenant;
  section: TEditableContentSection;
  documentId: string;
  listPath: string;
  languageTag: TMaybeUndefined<TLocaleBcp47Tag>;
  viewProps: TContentEditorViewProps;
};

export const PageEditorPage = async ({
  tenant,
  section,
  documentId,
  listPath,
  languageTag,
  viewProps,
}: TPageEditorPageProps) => {
  const { id } = tenant;
  const { setup } = viewProps;
  const [
    {
      moduleUses,
      pageSite,
      guide,
      hasTemplate,
      templateSections,
      siteColorMode,
    },
    t,
  ] = await Promise.all([
    loadPageEditor(tenant, viewProps.loaded.document, listPath),
    getTranslations('pageEditor'),
  ]);

  return (
    <ContentEditorView
      {...viewProps}
      setup={{ ...setup, site: { ...setup.site, ...pageSite } }}
      hasPreviewPane={true}
      actions={{
        ...viewProps.actions,
        publishSet: {
          publish: publishWithSectionsAction.bind(null, id, documentId),
          copyForThisPage: copySectionsForPageAction.bind(null, id, documentId),
        },
      }}
    >
      <PageEditorView
        hasTemplateHero={Boolean(templateSections?.hero)}
        moduleUses={moduleUses}
        siteColorMode={siteColorMode}
        guideCard={
          guide && (
            <GuideCard
              guide={guide}
              isTop={guide.id === documentId}
              href={withContentLanguageParam(
                guideHref(listPath, guide.id, documentId),
                languageTag,
              )}
            />
          )
        }
        inPlaceActions={{
          loadDocument: loadContentDocumentAction.bind(null, id, section),
          saveDraft: saveContentDraftAction.bind(null, id, section),
        }}
        pickerActions={{
          createModule: createModuleAction.bind(null, id, section),
          listLibraryModules: listLibraryModulesAction.bind(null, id),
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

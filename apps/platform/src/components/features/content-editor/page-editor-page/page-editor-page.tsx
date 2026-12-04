import {
  ContentEditorView,
  type TContentEditorViewProps,
} from '@platform/components/features/content-editor/content-editor-view/content-editor-view';
import { GuideCard } from '@platform/components/features/content-editor/guide-card';
import { PageEditorView } from '@platform/components/features/content-editor/page-editor-view';
import { TemplateSectionsCard } from '@platform/components/features/content-editor/template-sections-card';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { copySectionsForPageAction } from '@platform/server/content/copy-sections-for-page-action';
import { publishWithSectionsAction } from '@platform/server/content/publish-with-sections-action';
import { bindSectionEditorActions } from '@platform/server/content-editor/bind-section-editor-actions';
import { loadPageEditor } from '@platform/server/content-editor/load-page-editor';
import {
  contentDocumentHref,
  contentSectionPathOf,
  guideHref,
} from '@platform/utils/content-editor-routes/content-editor-routes';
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
      templateId,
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
          publish: publishWithSectionsAction.bind(
            null,
            id,
            section,
            documentId,
          ),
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
        {...bindSectionEditorActions(id, section)}
        templateSections={
          templateId && (
            <TemplateSectionsCard
              sections={templateSections}
              placement={t('templatePlacement')}
              editHref={contentDocumentHref(
                contentSectionPathOf(listPath)(CONTENT_SECTION.TEMPLATES),
                templateId,
              )}
            />
          )
        }
      />
    </ContentEditorView>
  );
};

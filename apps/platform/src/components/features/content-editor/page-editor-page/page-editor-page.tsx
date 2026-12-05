import {
  ContentEditorView,
  type TContentEditorViewProps,
} from '@platform/components/features/content-editor/content-editor-view/content-editor-view';
import { GuideCard } from '@platform/components/features/content-editor/guide-card';
import { PageEditorView } from '@platform/components/features/content-editor/page-editor-view';
import { PagesPanel } from '@platform/components/features/content-editor/pages-panel';
import { TemplateSectionsCard } from '@platform/components/features/content-editor/template-sections-card';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { bindModuleSectionActions } from '@platform/server/content-editor/bind-module-section-actions';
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
  const { setup } = viewProps;
  const { publishSet, inPlaceActions, pickerActions } =
    bindModuleSectionActions(tenant.id, section, documentId);
  const [
    { moduleUses, pageSite, guide, pagesPanelTop, templates, siteColorMode },
    t,
  ] = await Promise.all([
    loadPageEditor(tenant, viewProps.loaded.document, listPath),
    getTranslations('pageEditor'),
  ]);
  const templatesPath = contentSectionPathOf(listPath)(
    CONTENT_SECTION.TEMPLATES,
  );

  const editor = (
    <PageEditorView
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
      inPlaceActions={inPlaceActions}
      pickerActions={pickerActions}
      templates={
        templates && {
          type: templates.type,
          listPath: templatesPath,
          options: templates.templates.map(({ sections, ...choice }) => {
            const editHref = contentDocumentHref(templatesPath, choice.id);

            return {
              ...choice,
              editHref,
              hasHero: Boolean(sections?.hero),
              sectionsCard: (
                <TemplateSectionsCard
                  sections={sections}
                  placement={t('templatePlacement')}
                  editHref={editHref}
                />
              ),
            };
          }),
        }
      }
    />
  );

  return (
    <ContentEditorView
      {...viewProps}
      setup={{ ...setup, site: { ...setup.site, ...pageSite } }}
      hasPreviewPane={true}
      actions={{
        ...viewProps.actions,
        publishSet,
      }}
    >
      {pagesPanelTop ? (
        <PagesPanel
          top={pagesPanelTop}
          openId={documentId}
          target={{
            tenantId: tenant.id,
            listPath,
            isArchived: tenant.isArchived,
          }}
        >
          {editor}
        </PagesPanel>
      ) : (
        editor
      )}
    </ContentEditorView>
  );
};

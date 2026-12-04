import type { TContentEditorViewProps } from '@platform/components/features/content-editor/content-editor-view';
import { PostEditorView } from '@platform/components/features/content-editor/post-editor-view';
import { TemplateSectionsCard } from '@platform/components/features/content-editor/template-sections-card';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { loadPostEditorSetup } from '@platform/server/content/load-post-editor-setup';
import { bindModuleSectionActions } from '@platform/server/content-editor/bind-module-section-actions';
import { loadModuleSectionUses } from '@platform/server/content-editor/load-module-section-uses';
import { loadTemplateSections } from '@platform/server/content-editor/load-template-sections';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import { TEMPLATE_FIELD } from '@shinefold/config/content-model';
import { getTranslations } from 'next-intl/server';

type TPostEditorPageProps = {
  tenant: TPlatformTenant;
  section: TEditableContentSection;
  documentId: string;
  viewProps: TContentEditorViewProps;
};

export const PostEditorPage = async ({
  tenant,
  section,
  documentId,
  viewProps,
}: TPostEditorPageProps) => {
  const { document } = viewProps.loaded;
  const templateId = readReferenceId(document[TEMPLATE_FIELD]);
  const [postSetup, moduleUses, templateSections, t] = await Promise.all([
    loadPostEditorSetup(tenant, documentId),
    loadModuleSectionUses(tenant.id, document),
    templateId ? loadTemplateSections(tenant, templateId) : undefined,
    getTranslations('postEditor'),
  ]);
  const { publishSet, inPlaceActions, pickerActions } =
    bindModuleSectionActions(tenant.id, section, documentId);

  return (
    <PostEditorView
      {...viewProps}
      {...postSetup}
      actions={{ ...viewProps.actions, publishSet }}
      sections={{
        moduleUses,
        inPlaceActions,
        pickerActions,
        template: (
          <TemplateSectionsCard
            sections={templateSections}
            placement={t('templatePlacement')}
            emptyNote={templateId ? undefined : t('noTemplate')}
          />
        ),
      }}
    />
  );
};

import type { TContentEditorViewProps } from '@platform/components/features/content-editor/content-editor-view';
import {
  PostEditorView,
  type TPostEditorViewProps,
} from '@platform/components/features/content-editor/post-editor-view';
import { TemplateSectionsCard } from '@platform/components/features/content-editor/template-sections-card';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { bindModuleSectionActions } from '@platform/server/content-editor/bind-module-section-actions';
import { loadModuleSectionUses } from '@platform/server/content-editor/load-module-section-uses';
import { loadTemplateSections } from '@platform/server/content-editor/load-template-sections';
import {
  contentDocumentHref,
  contentSectionPathOf,
} from '@platform/utils/content-editor-routes/content-editor-routes';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import { TEMPLATE_FIELD } from '@shinefold/config/content-model';
import { getTranslations } from 'next-intl/server';

type TPostEditorPageProps = {
  tenant: TPlatformTenant;
  listPath: string;
  viewProps: TContentEditorViewProps;
  post: TPostEditorViewProps['post'];
};

export const PostEditorPage = async ({
  tenant,
  listPath,
  viewProps,
  post,
}: TPostEditorPageProps) => {
  const { document } = viewProps.loaded;
  const templateId = readReferenceId(document[TEMPLATE_FIELD]);
  const [moduleUses, templateSections, t] = await Promise.all([
    loadModuleSectionUses(tenant.id, document),
    templateId ? loadTemplateSections(tenant, templateId) : undefined,
    getTranslations('postEditor'),
  ]);
  const { publishSet, inPlaceActions, pickerActions } =
    bindModuleSectionActions(tenant.id, CONTENT_SECTION.POSTS, document._id);

  return (
    <PostEditorView
      {...viewProps}
      post={post}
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
            editHref={
              templateId &&
              contentDocumentHref(
                contentSectionPathOf(listPath)(CONTENT_SECTION.TEMPLATES),
                templateId,
              )
            }
          />
        ),
      }}
    />
  );
};

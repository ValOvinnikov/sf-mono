import {
  ContentEditorView,
  type TContentEditorViewProps,
} from '@platform/components/features/content-editor/content-editor-view/content-editor-view';
import { ModuleEditorView } from '@platform/components/features/content-editor/module-editor-view';
import { ModuleUsedOnCard } from '@platform/components/features/content-editor/module-editor-view/components/module-used-on-card/module-used-on-card';
import { publishModuleAction } from '@platform/server/content/publish-module-action';
import { loadModuleEditor } from '@platform/server/content-editor/load-module-editor';
import { contentSectionPathOf } from '@platform/utils/content-editor-routes/content-editor-routes';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TLocaleIsoCode } from '@shinefold/config/constants';

type TModuleEditorPageProps = {
  tenant: TPlatformTenant;
  documentId: string;
  listPath: string;
  language: TLocaleIsoCode;
  previewHref: (documentId: string) => string;
  viewProps: TContentEditorViewProps;
};

export const ModuleEditorPage = async ({
  tenant,
  documentId,
  listPath,
  language,
  previewHref,
  viewProps,
}: TModuleEditorPageProps) => {
  const { uses, siteColorMode } = await loadModuleEditor(
    tenant,
    documentId,
    language,
  );
  const [firstPage] = uses.pages;

  return (
    <ContentEditorView
      {...viewProps}
      links={{
        ...viewProps.links,
        preview: firstPage && previewHref(firstPage.id),
      }}
      hasPreviewPane={true}
      actions={{
        ...viewProps.actions,
        publishSet: {
          publish: publishModuleAction.bind(null, tenant.id, documentId),
        },
      }}
    >
      <ModuleEditorView
        pages={uses.pages}
        siteColorMode={siteColorMode}
        usedOnCard={
          <ModuleUsedOnCard
            uses={uses}
            sectionPath={contentSectionPathOf(listPath)}
          />
        }
      />
    </ContentEditorView>
  );
};

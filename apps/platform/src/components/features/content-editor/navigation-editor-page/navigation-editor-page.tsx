import {
  ContentEditorView,
  type TContentEditorViewProps,
} from '@platform/components/features/content-editor/content-editor-view/content-editor-view';
import { NavigationEditorView } from '@platform/components/features/content-editor/navigation-editor-view';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { createLinkAction } from '@platform/server/content/create-link-action';
import { loadContentDocumentAction } from '@platform/server/content/load-content-document-action';
import { publishNavigationAction } from '@platform/server/content/publish-navigation-action';
import { saveContentDraftAction } from '@platform/server/content/save-content-draft-action';
import { loadMenuLinks } from '@platform/server/content-editor/load-menu-links';
import { loadSiteColorMode } from '@platform/server/content-editor/load-site-color-mode';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';

type TNavigationEditorPageProps = {
  tenant: TPlatformTenant;
  viewProps: TContentEditorViewProps;
};

export const NavigationEditorPage = async ({
  tenant,
  viewProps,
}: TNavigationEditorPageProps) => {
  const { id } = tenant;
  const [menuLinks, siteColorMode] = await Promise.all([
    loadMenuLinks(tenant, viewProps.loaded.document),
    loadSiteColorMode(id),
  ]);

  return (
    <ContentEditorView
      {...viewProps}
      hasPreviewPane={true}
      hasBackLink={false}
      actions={{
        ...viewProps.actions,
        publishSet: { publish: publishNavigationAction.bind(null, id) },
      }}
    >
      <NavigationEditorView
        menuLinks={menuLinks}
        createLink={createLinkAction.bind(null, id)}
        inPlaceActions={{
          loadDocument: loadContentDocumentAction.bind(
            null,
            id,
            CONTENT_SECTION.NAVIGATION,
          ),
          saveDraft: saveContentDraftAction.bind(
            null,
            id,
            CONTENT_SECTION.NAVIGATION,
          ),
        }}
        siteColorMode={siteColorMode}
      />
    </ContentEditorView>
  );
};

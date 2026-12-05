import {
  ContentEditorView,
  type TContentEditorViewProps,
} from '@platform/components/features/content-editor/content-editor-view/content-editor-view';
import { FooterEditorCards } from '@platform/components/features/content-editor/footer-editor-cards';
import { LinkSetEditorView } from '@platform/components/features/content-editor/link-set-editor-view';
import { NavigationEditorCards } from '@platform/components/features/content-editor/navigation-editor-cards';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import type { TLinkSetSection } from '@platform/constants/content-section-editors';
import { createLinkAction } from '@platform/server/content/create-link-action';
import { publishLinkSetAction } from '@platform/server/content/publish-link-set-action';
import { bindInPlaceDocumentActions } from '@platform/server/content-editor/bind-in-place-document-actions';
import { loadMenuLinks } from '@platform/server/content-editor/load-menu-links';
import { loadSiteColorMode } from '@platform/server/content-editor/load-site-color-mode';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { ReactNode } from 'react';

const LINK_SET_CARDS = {
  [CONTENT_SECTION.NAVIGATION]: NavigationEditorCards,
  [CONTENT_SECTION.FOOTER]: FooterEditorCards,
} as const satisfies Record<TLinkSetSection, () => ReactNode>;

type TLinkSetEditorPageProps = {
  tenant: TPlatformTenant;
  section: TLinkSetSection;
  viewProps: TContentEditorViewProps;
};

export const LinkSetEditorPage = async ({
  tenant,
  section,
  viewProps,
}: TLinkSetEditorPageProps) => {
  const { id } = tenant;
  const Cards = LINK_SET_CARDS[section];
  const [menuLinks, siteColorMode] = await Promise.all([
    loadMenuLinks(tenant, viewProps.loaded.document),
    loadSiteColorMode(id),
  ]);

  return (
    <ContentEditorView
      {...viewProps}
      hasPreviewPane={true}
      actions={{
        ...viewProps.actions,
        publishSet: { publish: publishLinkSetAction.bind(null, id, section) },
      }}
    >
      <LinkSetEditorView
        menuLinks={menuLinks}
        createLink={createLinkAction.bind(null, id)}
        inPlaceActions={bindInPlaceDocumentActions(id, section)}
        siteColorMode={siteColorMode}
      >
        <Cards />
      </LinkSetEditorView>
    </ContentEditorView>
  );
};

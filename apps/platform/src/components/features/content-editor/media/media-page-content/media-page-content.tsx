import { MediaDetailPanel } from '@platform/components/features/content-editor/media/media-detail-panel';
import { MediaView } from '@platform/components/features/content-editor/media/media-view';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import type { TPlatformViewer } from '@platform/server/auth/platform-viewer';
import { canOfferUpgrade } from '@platform/server/billing/can-offer-upgrade';
import { listAssetUsersAction } from '@platform/server/content/media/list-asset-users-action';
import { loadMediaLibrary } from '@platform/server/content/media/load-media-library';
import {
  contentEditorHref,
  type TContentSectionPath,
} from '@platform/utils/content-editor-routes/content-editor-routes';
import {
  mediaGridHref,
  type TMediaListQuery,
} from '@platform/utils/media-list-query/media-list-query';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { queries } from '@shinefold/db';

export type TMediaPageContentProps = {
  tenant: TPlatformTenant;
  viewer: TPlatformViewer;
  listQuery: TMediaListQuery;
  sectionPath: TContentSectionPath;
};

export const MediaPageContent = async ({
  tenant,
  viewer,
  listQuery,
  sectionPath,
}: TMediaPageContentProps) => {
  const basePath = sectionPath(CONTENT_SECTION.MEDIA);
  const { image } = listQuery;
  const [{ openImage, ...library }, users] = await Promise.all([
    loadMediaLibrary({ tenant, listQuery, basePath }),
    image ? listAssetUsersAction(tenant.id, image) : undefined,
  ]);
  const uses = users?.map(({ id, title, section }) => ({
    id,
    title,
    href: section && contentEditorHref(sectionPath, section, id),
  }));

  return (
    <MediaView
      library={library}
      listQuery={listQuery}
      basePath={basePath}
      archivedAt={tenant.archivedAt}
      canUpgrade={canOfferUpgrade(tenant, viewer)}
      panel={
        openImage && (
          <MediaDetailPanel
            key={openImage.id}
            tenantId={tenant.id}
            image={openImage}
            uses={uses}
            uploadLimits={library.uploadLimits}
            isArchived={tenant.isArchived}
            gridHref={mediaGridHref(basePath, listQuery)}
            languages={{
              defaultLanguage: tenant.locale,
              liveLanguages: queries.tenants.selectLiveLocalesWithin(
                tenant,
                tenant.entitlements,
              ),
            }}
          />
        )
      }
    />
  );
};

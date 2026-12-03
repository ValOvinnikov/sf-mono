import { MediaDetailPanel } from '@platform/components/features/content-editor/media/media-detail-panel';
import { MediaView } from '@platform/components/features/content-editor/media/media-view';
import type { TPlatformViewer } from '@platform/server/auth/platform-viewer';
import { canOfferUpgrade } from '@platform/server/billing/can-offer-upgrade';
import { loadMediaLibrary } from '@platform/server/content/media/load-media-library';
import type { TMediaListQuery } from '@platform/utils/media-list-query/media-list-query';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';

export type TMediaPageContentProps = {
  tenant: TPlatformTenant;
  viewer: TPlatformViewer;
  listQuery: TMediaListQuery;
  basePath: string;
};

export const MediaPageContent = async ({
  tenant,
  viewer,
  listQuery,
  basePath,
}: TMediaPageContentProps) => {
  const { openImage, ...library } = await loadMediaLibrary({
    tenant,
    listQuery,
    basePath,
  });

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
            image={openImage}
            tenantId={tenant.id}
            isReadOnly={tenant.isArchived}
          />
        )
      }
    />
  );
};

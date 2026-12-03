import { MediaDetailPanel } from '@platform/components/features/content-editor/media/media-detail-panel';
import { MediaView } from '@platform/components/features/content-editor/media/media-view';
import { loadMediaLibrary } from '@platform/server/content/media/load-media-library';
import type { TMediaListQuery } from '@platform/utils/media-list-query/media-list-query';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';

export type TMediaPageContentProps = {
  tenant: TPlatformTenant;
  listQuery: TMediaListQuery;
  basePath: string;
};

export const MediaPageContent = async ({
  tenant,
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

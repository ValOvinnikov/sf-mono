export const CONTENT_TRASH_KEPT_DAYS = 30;
export const UNRECORDED_UPLOAD_KEPT_DAYS = 1;
export const CONTENT_MEDIA_BLOB_PREFIX = 'tenants/';
// Brand and email logos share the tenants/ prefix but have no asset row, so only media/ files are swept.
export const CONTENT_MEDIA_PATHNAME_PATTERN = /^tenants\/[^/]+\/media\//;
export const CONTENT_TRASH_LOG = {
  SWEEP_NOT_CONFIGURED: 'content_trash.sweep_not_configured',
  SWEEP_FAILED: 'content_trash.sweep_failed',
  SWEPT: 'content_trash.swept',
  IMAGES_EXPIRED: 'content_trash.images_expired',
  UNRECORDED_FILES_DELETED: 'content_trash.unrecorded_files_deleted',
  FILE_DELETE_FAILED: 'content_trash.file_delete_failed',
  BLOB_NOT_CONFIGURED: 'content_trash.blob_not_configured',
} as const;

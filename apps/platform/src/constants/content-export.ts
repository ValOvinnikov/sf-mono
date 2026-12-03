export const CONTENT_EXPORT_LOG = {
  ARGUMENTS_INVALID: 'content_export.arguments_invalid',
  TENANT_NOT_FOUND: 'content_export.tenant_not_found',
  TENANT_NOT_ON_POSTGRES: 'content_export.tenant_not_on_postgres',
  OPERATOR_NOT_FOUND: 'content_export.operator_not_found',
  FILE_UNREADABLE: 'content_export.file_unreadable',
  UPLOADS_NOT_CONFIGURED: 'content_export.uploads_not_configured',
  DOCUMENT_INVALID: 'content_export.document_invalid',
  ASSET_REFUSED: 'content_export.asset_refused',
  ASSET_DELETE_FAILED: 'content_export.asset_delete_failed',
  PLANNED: 'content_export.planned',
  IMPORTED: 'content_export.imported',
  IMPORT_FAILED: 'content_export.import_failed',
} as const;

export const SANITY_EXPORT_ASSET_KIND = {
  IMAGE: 'image',
  FILE: 'file',
} as const;

export const SANITY_EXPORT_FILE = {
  DATA: 'data.ndjson',
  ASSET_MAP: 'assets.json',
} as const;

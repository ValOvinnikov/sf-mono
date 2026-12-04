import { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import { CONTENT_LIST_SEARCH_PARAM } from '@platform/constants/content-list';
import { TENANT_REFUSAL } from '@platform/constants/tenant';
import { TEXT_INPUT_TYPE } from '@platform/constants/text-input';
import { IMAGE_CONTENT_TYPE } from '@platform/constants/upload';
import type { TValueOf } from '@shinefold/config/utils';
import { CONTENT_ASSET_TRASH_REFUSAL } from '@shinefold/db/constants';

export const ACCEPTED_MEDIA_TYPES = [
  IMAGE_CONTENT_TYPE.JPEG,
  IMAGE_CONTENT_TYPE.PNG,
  IMAGE_CONTENT_TYPE.WEBP,
  IMAGE_CONTENT_TYPE.AVIF,
  IMAGE_CONTENT_TYPE.GIF,
  IMAGE_CONTENT_TYPE.SVG,
] as const;

export const MEDIA_MAX_DIMENSION_PX = 8000;

export const MEDIA_UPLOAD_BATCH_FILES = 20;

export const MEDIA_UPLOADS_IN_FLIGHT = 3;

export const MEDIA_FILENAME_MAX_LENGTH = 200;

export const MEDIA_ALT_TEXT_MAX_LENGTH = 250;

// Fits the blur placeholder well under 1 KB as a WebP `data:` URL.
export const MEDIA_BLUR_PLACEHOLDER_PX = 16;

export const MEDIA_PAGE_SIZE = 60;

export const MEDIA_GRID_SKELETON_TILES = 12;

// The panel's 1.5 : 1 share of the content, taken of the viewport so `sizes` errs larger.
export const MEDIA_PANEL_VIEWPORT_PERCENT = 40;

export const MEDIA_SEARCH_INPUT_ID = 'media-search-input';

export const MEDIA_LIST_SEARCH_PARAM = {
  SEARCH: TEXT_INPUT_TYPE.SEARCH,
  SORT: 'sort',
  PAGE: CONTENT_LIST_SEARCH_PARAM.PAGE,
  IMAGE: 'image',
  USAGE: 'usage',
} as const;

export const MEDIA_UPLOAD_INPUT_TEST_ID = 'media-upload-input';
export const MEDIA_REPLACE_INPUT_TEST_ID = 'media-replace-input';
export const MEDIA_REPLACE_STATUS_TEST_ID = 'media-replace-status';
export const MEDIA_UPLOAD_PERCENT_MAX = 100;

export const IMAGE_FIELD_THUMBNAIL_TEST_ID = 'image-field-thumbnail';

export const MEDIA_UPLOAD_PHASE = {
  UPLOADING: 'UPLOADING',
  PROCESSING: 'PROCESSING',
  DONE: 'DONE',
  REFUSED: 'REFUSED',
  FAILED: 'FAILED',
} as const;

export type TMediaUploadPhase = TValueOf<typeof MEDIA_UPLOAD_PHASE>;

export const FIELD_IMAGE_STATUS = {
  LOADING: 'LOADING',
  FOUND: 'FOUND',
  DELETED: 'DELETED',
  FAILED: 'FAILED',
} as const;

export const IMAGE_FIELD_DIALOG = {
  PICKER: 'PICKER',
  FOCAL_POINT: 'FOCAL_POINT',
} as const;

export type TImageFieldDialog = TValueOf<typeof IMAGE_FIELD_DIALOG>;

export const MEDIA_ASSET_REFUSAL = {
  NOT_ALLOWED: CONTENT_DRAFT_SAVE_REFUSAL.NOT_ALLOWED,
  NOT_FOUND: CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND,
  ARCHIVED: CONTENT_DRAFT_SAVE_REFUSAL.ARCHIVED,
} as const;

export type TMediaAssetRefusal = TValueOf<typeof MEDIA_ASSET_REFUSAL>;

export const MEDIA_ASSET_CHANGE = {
  FOCAL_POINT: 'FOCAL_POINT',
  ALT_TEXT: 'ALT_TEXT',
} as const;

export const MEDIA_LOG = {
  UPLOAD_REFUSED: 'media.upload_refused',
  UPLOAD_RECORDED: 'media.upload_recorded',
  FILE_REPLACED: 'media.file_replaced',
  REPLACE_LIMIT_RECHECK_FAILED: 'media.replace_limit_recheck_failed',
  UPLOAD_FAILED: 'media.upload_failed',
  UPLOAD_DELETE_FAILED: 'media.upload_delete_failed',
  FOCAL_POINT_REFUSED: 'media.focal_point_refused',
  FOCAL_POINT_FAILED: 'media.focal_point_failed',
  ALT_TEXT_REFUSED: 'media.alt_text_refused',
  ALT_TEXT_FAILED: 'media.alt_text_failed',
  USERS_REVALIDATE_FAILED: 'media.users_revalidate_failed',
  USES_FAILED: 'media.uses_failed',
  TRASH_FAILED: 'media.trash_failed',
  LIST_FAILED: 'media.list_failed',
  FIELD_IMAGES_FAILED: 'media.field_images_failed',
} as const;

export const MEDIA_TRASH_REFUSAL = {
  ...CONTENT_ASSET_TRASH_REFUSAL,
  ARCHIVED: TENANT_REFUSAL.ARCHIVED,
} as const;

export type TMediaTrashRefusal = TValueOf<typeof MEDIA_TRASH_REFUSAL>;

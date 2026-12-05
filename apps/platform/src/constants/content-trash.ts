import { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import { CONTENT_DOCUMENT_REFUSAL } from '@platform/constants/content-list';
import { CONTENT_PERMISSION_REFUSAL } from '@platform/constants/content-permissions';
import { DATA_TABLE_COLUMN } from '@platform/constants/data-table';
import { TENANT_REFUSAL } from '@platform/constants/tenant';
import type { TValueOf } from '@shinefold/config/utils';
import { CONTENT_ASSET_TRASH_REFUSAL } from '@shinefold/db/constants';

export const CONTENT_TRASH_REFUSAL = {
  NOT_FOUND: TENANT_REFUSAL.NOT_FOUND,
  ARCHIVED: TENANT_REFUSAL.ARCHIVED,
  NOT_ALLOWED: CONTENT_DRAFT_SAVE_REFUSAL.NOT_ALLOWED,
  PERMANENT: CONTENT_DOCUMENT_REFUSAL.PERMANENT,
  IN_USE: CONTENT_ASSET_TRASH_REFUSAL.IN_USE,
  OWNER_ONLY: CONTENT_PERMISSION_REFUSAL.OWNER_ONLY,
  LAST_TEMPLATE: 'LAST_TEMPLATE',
} as const;

export type TContentTrashRefusal = TValueOf<typeof CONTENT_TRASH_REFUSAL>;

export const CONTENT_TRASH_LOG = {
  MOVE_FAILED: 'content_trash.move_failed',
  RESTORE_FAILED: 'content_trash.restore_failed',
  DELETE_FOREVER_FAILED: 'content_trash.delete_forever_failed',
  EMPTY_FAILED: 'content_trash.empty_failed',
  FILE_DELETE_FAILED: 'content_trash.file_delete_failed',
} as const;

export const CONTENT_TRASH_ITEM_KIND = {
  DOCUMENT: 'DOCUMENT',
  IMAGE: 'IMAGE',
} as const;

export type TContentTrashItemKind = TValueOf<typeof CONTENT_TRASH_ITEM_KIND>;

export const CONTENT_TRASH_COLUMN = {
  ITEM: 'ITEM',
  KIND: 'KIND',
  DELETED: 'DELETED',
  KEPT_FOR: 'KEPT_FOR',
  ACTIONS: DATA_TABLE_COLUMN.ACTIONS,
} as const;

export const CONTENT_TRASH_WARNING_DAYS = 3;

export const CONTENT_TRASH_HEADING_ID = 'content-trash-heading';

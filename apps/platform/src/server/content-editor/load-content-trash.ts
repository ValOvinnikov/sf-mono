import 'server-only';

import { CONTENT_EDITOR_TYPES } from '@platform/constants/content-section-editors';
import {
  CONTENT_TRASH_ITEM_KIND,
  type TContentTrashItemKind,
} from '@platform/constants/content-trash';
import {
  contentTitlePathsByType,
  contentTitleText,
} from '@platform/utils/content-document-title/content-document-title';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import type { TLooseTranslator } from '@platform/utils/loose-translator/loose-translator';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { trashDaysLeft } from '@platform/utils/trash-days-left/trash-days-left';
import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { getTranslations } from 'next-intl/server';
import { sortBy } from 'remeda';

export type TContentTrashRow = {
  id: string;
  itemKind: TContentTrashItemKind;
  title: string;
  kind: string;
  sizeBytes: TMaybeUndefined<number>;
  deletedAt: Date;
  deletedByName: TMaybeNull<string>;
  daysLeft: number;
};

export const loadContentTrash = async (
  tenant: TPlatformTenant,
): Promise<TContentTrashRow[]> => {
  const [documents, images, tEditor, tModel, tTrash] = await Promise.all([
    queries.contentDocuments.listTrashedContentDocuments(
      tenant.id,
      contentTitlePathsByType(CONTENT_EDITOR_TYPES),
    ),
    queries.contentAssets.listTrashedContentAssets(tenant.id),
    getTranslations('contentEditor'),
    getTranslations('contentModel'),
    getTranslations('contentTrash'),
  ]);
  const typeName: TLooseTranslator = tModel;
  const now = new Date();

  const documentRows = documents.map(
    ({ id, type, title, deletedAt, deletedByName }): TContentTrashRow => ({
      id,
      itemKind: CONTENT_TRASH_ITEM_KIND.DOCUMENT,
      title:
        contentTitleText(title, tenant.locale) ??
        untitledContentTitle(tEditor, tModel, type),
      kind: typeName(contentModelCopy.typeTitle(type)),
      sizeBytes: undefined,
      deletedAt,
      deletedByName,
      daysLeft: trashDaysLeft(deletedAt, now),
    }),
  );
  const imageRows = images.map(
    ({
      id,
      filename,
      sizeBytes,
      deletedAt,
      deletedByName,
    }): TContentTrashRow => ({
      id,
      itemKind: CONTENT_TRASH_ITEM_KIND.IMAGE,
      title: filename,
      kind: tTrash('kindImage'),
      sizeBytes,
      deletedAt,
      deletedByName: deletedByName ?? null,
      daysLeft: trashDaysLeft(deletedAt, now),
    }),
  );

  return sortBy(
    [...documentRows, ...imageRows],
    [({ deletedAt }) => deletedAt.getTime(), 'desc'],
  );
};

export type TContentTrashLink = {
  count: number;
  href: string;
};

export const loadContentTrashCount = async (tenantId: string) => {
  const [documents, images] = await Promise.all([
    queries.contentDocuments.listTrashedContentDocuments(tenantId, {}),
    queries.contentAssets.listTrashedContentAssets(tenantId),
  ]);
  return documents.length + images.length;
};

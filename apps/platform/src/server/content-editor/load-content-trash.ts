import 'server-only';

import { CONTENT_EDITOR_TYPES } from '@platform/constants/content-section-editors';
import {
  contentTitlePathsByType,
  contentTitleText,
} from '@platform/utils/content-document-title/content-document-title';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import type { TLooseTranslator } from '@platform/utils/loose-translator/loose-translator';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { trashDaysLeft } from '@platform/utils/trash-days-left/trash-days-left';
import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import type { TMaybeNull } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { getTranslations } from 'next-intl/server';

export type TContentTrashRow = {
  id: string;
  title: string;
  kind: string;
  deletedAt: Date;
  deletedByName: TMaybeNull<string>;
  daysLeft: number;
};

export const loadContentTrash = async (
  tenant: TPlatformTenant,
): Promise<TContentTrashRow[]> => {
  const [documents, tEditor, tModel] = await Promise.all([
    queries.contentDocuments.listTrashedContentDocuments(
      tenant.id,
      contentTitlePathsByType(CONTENT_EDITOR_TYPES),
    ),
    getTranslations('contentEditor'),
    getTranslations('contentModel'),
  ]);
  const typeName: TLooseTranslator = tModel;
  const now = new Date();

  return documents.map(({ id, type, title, deletedAt, deletedByName }) => ({
    id,
    title:
      contentTitleText(title, tenant.locale) ??
      untitledContentTitle(tEditor, tModel, type),
    kind: typeName(contentModelCopy.typeTitle(type)),
    deletedAt,
    deletedByName,
    daysLeft: trashDaysLeft(deletedAt, now),
  }));
};

export type TContentTrashLink = {
  count: number;
  href: string;
};

export const loadContentTrashCount = async (tenantId: string) =>
  (await queries.contentDocuments.listTrashedContentDocuments(tenantId, {}))
    .length;

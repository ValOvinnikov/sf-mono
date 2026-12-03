'use server';

import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { MEDIA_LOG } from '@platform/constants/media';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { documentTitlePathsByType } from '@platform/server/content-editor/list-content-rows';
import { contentTitleText } from '@platform/utils/content-document-title/content-document-title';
import { contentSectionOfType } from '@platform/utils/content-editor-section/content-editor-section';
import { contentRowLanguage } from '@platform/utils/content-row-language/content-row-language';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import { contentTypes } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { getTranslations } from 'next-intl/server';

import { mediaAssetIdSchema } from './media-asset-id-schema';

export type TAssetUser = {
  id: string;
  title: string;
  section: TMaybeUndefined<TEditableContentSection>;
};

const TITLE_PATHS_BY_TYPE = documentTitlePathsByType(
  contentTypes.map(({ name }) => name),
);

export const listAssetUsersAction = async (
  tenantId: string,
  assetId: string,
): Promise<TMaybeUndefined<TAssetUser[]>> => {
  const parsedTenantId = tenantIdSchema.safeParse(tenantId);
  const parsedAssetId = mediaAssetIdSchema.safeParse(assetId);
  if (!parsedTenantId.success || !parsedAssetId.success) return undefined;

  const { tenant } = await requireContentEditor(parsedTenantId.data);

  try {
    const [uses, tEditor, tModel] = await Promise.all([
      queries.contentAssets.listContentAssetUses(
        tenant.id,
        parsedAssetId.data,
        TITLE_PATHS_BY_TYPE,
      ),
      getTranslations('contentEditor'),
      getTranslations('contentModel'),
    ]);

    return uses.map(({ id, type, language, title }) => ({
      id,
      title:
        contentTitleText(title, contentRowLanguage(language, tenant.locale)) ??
        untitledContentTitle(tEditor, tModel, type),
      section: contentSectionOfType(type),
    }));
  } catch (error) {
    logger.error(MEDIA_LOG.USES_FAILED, {
      tenantId: tenant.id,
      assetId: parsedAssetId.data,
      ...toLoggableError(error),
    });
    return undefined;
  }
};

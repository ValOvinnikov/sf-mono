import 'server-only';

import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import {
  buildNewDocument,
  findContentType,
  type TDocumentType,
} from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';

import { withKindTemplate } from './kind-template';

export const buildNewKindDocument = async (
  tenant: TPlatformTenant,
  type: TDocumentType,
  id: string,
  extraFields: Record<string, unknown> = {},
): Promise<TContentDocument> =>
  withKindTemplate(tenant.id, {
    ...buildNewDocument(
      type,
      await buildContentModelContext(tenant),
      findContentType,
    ),
    ...extraFields,
    _type: type.name,
    _id: id,
  });

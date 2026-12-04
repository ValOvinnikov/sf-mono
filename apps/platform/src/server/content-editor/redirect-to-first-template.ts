import 'server-only';

import { loadTemplateKinds } from '@platform/server/content-editor/load-template-kinds';
import { contentDocumentHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { notFound, redirect } from 'next/navigation';

export const redirectToFirstTemplate = async (
  tenant: Pick<TPlatformTenant, 'id' | 'locale'>,
  listPath: string,
): Promise<never> => {
  const {
    kinds: [first],
  } = await loadTemplateKinds(tenant);
  const [template] = first?.templates ?? [];

  if (!template) notFound();

  redirect(contentDocumentHref(listPath, template.id));
};

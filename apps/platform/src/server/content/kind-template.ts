import 'server-only';

import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { PAGE_TEMPLATE_TYPE } from '@platform/constants/template-kinds';
import { contentDocumentTitle } from '@platform/utils/content-document-title/content-document-title';
import { pageTemplateName } from '@platform/utils/page-template-name/page-template-name';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { templateTypeOf } from '@platform/utils/template-type-of/template-type-of';
import { TEMPLATE_FIELD, TITLE_FIELD } from '@shinefold/config/content-model';
import { reference } from '@shinefold/config/starter-content/starter-fields';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { getTranslations } from 'next-intl/server';
import { firstBy } from 'remeda';

import { publishNewDocument } from './publish-new-document';

export type TKindTemplateCreator = {
  tenant: Pick<TPlatformTenant, 'id' | 'locale'>;
  userId: string;
  onPageTemplateCreated?: (templateId: string) => void;
};

const kindTemplateId = async (
  tenantId: string,
  templateType: string,
): Promise<TMaybeUndefined<string>> => {
  const templates = await queries.contentDocuments.listContentDocuments(
    tenantId,
    CONTENT_COPY.PUBLISHED,
    templateType,
  );
  const ids = templates.map(({ document }) => document._id);
  const pageCounts = await queries.contentDocuments.countTemplatePages(
    tenantId,
    ids,
    CONTENT_COPY.PUBLISHED,
  );

  return firstBy(ids, [(id) => pageCounts[id] ?? 0, 'desc']);
};

const createPageTemplate = async (
  { tenant, userId, onPageTemplateCreated }: TKindTemplateCreator,
  page: TContentDocument,
): Promise<string> => {
  const t = await getTranslations('templateList.pageTemplateName');
  const pageTitle = contentDocumentTitle(page, tenant.locale);
  const id = crypto.randomUUID();
  onPageTemplateCreated?.(id);
  const published = await publishNewDocument(tenant.id, userId, {
    _id: id,
    _type: PAGE_TEMPLATE_TYPE,
    [TITLE_FIELD]: pageTemplateName(t, pageTitle),
  });
  if (!published) {
    throw new Error(`The page template ${id} could not be published`);
  }

  return id;
};

export const withKindTemplate = async <TDocument extends TContentDocument>(
  creator: TKindTemplateCreator,
  document: TDocument,
): Promise<TDocument> => {
  const templateType = templateTypeOf(document._type);
  if (!templateType) return document;

  const templateId =
    document._type === ADDED_PAGE_TYPE
      ? await createPageTemplate(creator, document)
      : await kindTemplateId(creator.tenant.id, templateType);

  return templateId
    ? { ...document, [TEMPLATE_FIELD]: reference(templateId) }
    : document;
};

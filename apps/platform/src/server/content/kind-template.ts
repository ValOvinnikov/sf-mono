import 'server-only';

import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { PAGE_TEMPLATE_TYPE } from '@platform/constants/template-kinds';
import { contentDocumentTitle } from '@platform/utils/content-document-title/content-document-title';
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

import { recordContentPublished } from './record-content-audit-event';

export type TKindTemplateCreator = {
  tenant: Pick<TPlatformTenant, 'id' | 'locale'>;
  userId: string;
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
  { tenant, userId }: TKindTemplateCreator,
  page: TContentDocument,
): Promise<string> => {
  const t = await getTranslations('templateList.pageTemplateName');
  const pageTitle = contentDocumentTitle(page, tenant.locale);
  const id = crypto.randomUUID();
  const saved = await queries.contentDocuments.saveContentDocumentDraft(
    tenant.id,
    {
      _id: id,
      _type: PAGE_TEMPLATE_TYPE,
      [TITLE_FIELD]: pageTitle
        ? t('named', { title: pageTitle })
        : t('untitled'),
    },
    undefined,
    userId,
  );
  const published =
    saved.ok &&
    (await queries.contentDocuments.publishContentDocument(
      tenant.id,
      id,
      saved.data.revision,
      userId,
    ));
  if (!published || !published.ok) {
    throw new Error(`The page template ${id} could not be published`);
  }
  await recordContentPublished(tenant.id, {
    rootId: id,
    documents: [published.data],
    redirects: [],
  });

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

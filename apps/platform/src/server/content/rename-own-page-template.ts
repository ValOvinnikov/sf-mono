import 'server-only';

import { PAGE_TEMPLATE_TYPE } from '@platform/constants/template-kinds';
import { TITLE_FIELD } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';

import { settleSavedDraft } from './settle-saved-draft';
import { mostTemplatePageUses } from './template-page-uses';

type TTemplateRename = {
  tenantId: string;
  userId: string;
  templateId: string;
  from: string;
  to: string;
};

const renamePublishedCopy = async (
  { tenantId, templateId, to }: TTemplateRename,
  published: TContentDocument,
  revision: number,
): Promise<number> => {
  const replaced =
    await queries.contentDocuments.replaceContentDocumentAtRevision(
      tenantId,
      { ...published, [TITLE_FIELD]: to },
      revision,
    );
  if (!replaced) {
    throw new Error(`The page template ${templateId} could not be renamed`);
  }

  return revision + 1;
};

const renameDraft = async (
  { tenantId, userId, templateId, to }: TTemplateRename,
  draft: TContentDocument,
  revision: number,
): Promise<number> => {
  const saved = await queries.contentDocuments.saveContentDocumentDraft(
    tenantId,
    { ...draft, [TITLE_FIELD]: to },
    revision,
    userId,
  );
  if (!saved.ok) {
    throw new Error(`The page template ${templateId} draft was not renamed`);
  }

  return saved.data.revision;
};

export const renameOwnPageTemplate = async (
  rename: TTemplateRename,
): Promise<void> => {
  const { tenantId, userId, templateId, from } = rename;
  const { getContentDocument, getContentDocumentDraft } =
    queries.contentDocuments;
  const [draft, published] = await Promise.all([
    getContentDocumentDraft(tenantId, templateId),
    getContentDocument(tenantId, templateId, CONTENT_COPY.PUBLISHED),
  ]);
  const current = draft ?? published;
  if (
    current?.document._type !== PAGE_TEMPLATE_TYPE ||
    current.document[TITLE_FIELD] !== from ||
    (await mostTemplatePageUses(tenantId, templateId)) > 1
  ) {
    return;
  }

  const draftRevision = draft
    ? await renameDraft(rename, draft.document, current.revision)
    : current.revision;
  if (!published) return;

  const revision = await renamePublishedCopy(
    rename,
    published.document,
    draftRevision,
  );
  if (draft) {
    await settleSavedDraft({
      tenantId,
      documentId: templateId,
      revision,
      userId,
    });
  }
};

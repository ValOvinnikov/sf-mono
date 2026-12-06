'use server';

import {
  CONTENT_DOCUMENT_LOG,
  CONTENT_DOCUMENT_REFUSAL,
} from '@platform/constants/content-list';
import { SUB_PAGE_BATCH_MAX } from '@platform/constants/page-tree';
import {
  canAddSubPage,
  findPageRow,
} from '@platform/utils/page-tree-placement/page-tree-placement';
import { isOutcomeSuccess } from '@shinefold/config';
import {
  LANDING_PARENT_FIELD,
  LANGUAGE_FIELD,
  SLUG_FIELD,
  TITLE_FIELD,
} from '@shinefold/config/content-model';
import {
  reference,
  slug,
} from '@shinefold/config/starter-content/starter-fields';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { toSlug } from '@shinefold/utils/slug';
import { z } from 'zod';

import { loadAddedPageForest } from './added-page-forest';
import { admitAddedPageCreation } from './admit-added-page-creation';
import { buildNewKindDocument } from './build-new-kind-document';
import {
  refusedNewDocument,
  type TNewContentDocumentResult,
} from './content-document-action-input';
import { rankAfterWrite } from './rank-section-pages';
import { saveNewContentDocument } from './save-new-content-document';

const titlesSchema = z
  .array(z.string().trim().min(1))
  .min(1)
  .max(SUB_PAGE_BATCH_MAX);

const titledFields = (title: TMaybeUndefined<string>) =>
  title ? { [TITLE_FIELD]: title, [SLUG_FIELD]: slug(toSlug(title)) } : {};

export const createSubPageAction = async (
  tenantId: string,
  parentId: string,
  titles?: readonly string[],
): Promise<TNewContentDocumentResult> => {
  const parsedTitles = titles && titlesSchema.safeParse(titles);
  if (parsedTitles && !parsedTitles.success) {
    return refusedNewDocument(CONTENT_DOCUMENT_REFUSAL.NOT_FOUND);
  }

  const access = await admitAddedPageCreation(tenantId);
  if (!access.isAdmitted) return access.refusal;

  const {
    context: { tenant, membership },
    type,
  } = access;
  const forest = await loadAddedPageForest(tenant, parentId);
  const parent = findPageRow(forest, parentId);
  if (!parent || !canAddSubPage(forest, parentId)) {
    return refusedNewDocument(CONTENT_DOCUMENT_REFUSAL.NOT_FOUND);
  }

  const createdIds: string[] = [];
  let result: TMaybeUndefined<TNewContentDocumentResult>;

  for (const title of parsedTitles?.data ?? [undefined]) {
    result = await saveNewContentDocument({
      tenantId: tenant.id,
      userId: membership.userId,
      failureEvent: CONTENT_DOCUMENT_LOG.CREATE_FAILED,
      buildDocument: (id, onPageTemplateCreated) =>
        buildNewKindDocument(
          { tenant, userId: membership.userId, onPageTemplateCreated },
          type,
          id,
          {
            [LANGUAGE_FIELD]: parent.language,
            [LANDING_PARENT_FIELD]: reference(parentId),
            ...titledFields(title),
          },
        ),
    });
    if (!isOutcomeSuccess(result)) break;

    createdIds.push(result.id);
  }

  if (hasArrayGotItems(createdIds)) {
    await rankAfterWrite({
      tenantId: tenant.id,
      parentId,
      language: parent.language,
      pageIds: [...parent.children.map(({ id }) => id), ...createdIds],
    });
  }

  return result ?? refusedNewDocument(CONTENT_DOCUMENT_REFUSAL.NOT_FOUND);
};

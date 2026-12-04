'use server';

import {
  CONTENT_EDITOR_LOG,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import { loadModuleUses } from '@platform/server/content-editor/module-uses';
import { contentDocumentTitle } from '@platform/utils/content-document-title/content-document-title';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME, isOutcomeSuccess } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { toOutcome } from '@shinefold/utils/to-outcome';

import {
  admitContentRevisionAction,
  findSectionDocument,
} from './admit-content-revision-action';
import { publishContentAction } from './publish-content-action';
import {
  publishSetInputSchema,
  type TPublishSetInput,
  type TPublishSetResult,
  type TSharedChange,
} from './publish-set/publish-set-types';

const { MODULES } = CONTENT_SECTION;

const findLiveChange = async (
  tenantId: string,
  documentId: string,
  revision: number,
): Promise<TMaybeUndefined<TSharedChange>> => {
  const access = await admitContentRevisionAction(tenantId, MODULES, {
    revision,
  });
  if (!access.isAdmitted) return undefined;

  const { tenant } = access.context;
  const entry = await findSectionDocument(tenant.id, MODULES, documentId);
  if (!entry) return undefined;

  const { pages } = await loadModuleUses(
    tenant.id,
    documentId,
    CONTENT_COPY.PUBLISHED,
    tenant.locale,
  );

  return hasArrayGotItems(pages)
    ? {
        id: documentId,
        type: entry.document._type,
        title: contentDocumentTitle(entry.document, tenant.locale),
        pages,
      }
    : undefined;
};

export const publishModuleAction = async (
  tenantId: string,
  documentId: string,
  input: TPublishSetInput,
): Promise<TPublishSetResult> => {
  const parsed = publishSetInputSchema.safeParse(input);
  const revision = parsed.success ? parsed.data.revision : input.revision;

  if (parsed.success && !parsed.data.isEverywhere) {
    try {
      const change = await findLiveChange(tenantId, documentId, revision);
      if (change) {
        return {
          outcome: ACTION_OUTCOME.REFUSED,
          reason: CONTENT_PUBLISH_REFUSAL.SHARED_CHANGES,
          sharedChanges: [change],
        };
      }
    } catch (error) {
      logger.error(CONTENT_EDITOR_LOG.PUBLISH_FAILED, {
        tenantId,
        documentId,
        ...toLoggableError(error),
      });
      return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
    }
  }

  const result = await publishContentAction(tenantId, MODULES, documentId, {
    revision,
  });

  return isOutcomeSuccess(result) ? { ...result, published: [] } : result;
};

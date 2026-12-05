import 'server-only';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { isErrorProblem } from '@platform/utils/content-field-problem/content-field-problem';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { ACTION_OUTCOME } from '@shinefold/config';
import { CONTENT_RULE } from '@shinefold/config/constants';
import {
  type TContentModelContext,
  validateContentDocument,
} from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { toOutcome } from '@shinefold/utils/to-outcome';

import type { TLinkDestination } from './build-link-document';
import { createLinkDocument } from './create-link-document';
import type { TSaveRichTextLinkResult } from './rich-text-link-result';
import { findReusableLink, listPublishedLinks } from './rich-text-links';

export type TLinkScope = {
  tenant: TPlatformTenant;
  userId: string;
  published: TContentDocument[];
  context: TContentModelContext;
};

export const loadLinkScope = async (
  tenant: TPlatformTenant,
  userId: string,
): Promise<TLinkScope> => {
  const [published, context] = await Promise.all([
    listPublishedLinks(tenant.id),
    buildContentModelContext(tenant),
  ]);

  return { tenant, userId, published, context };
};

export const saveLinkDocument = async (
  { tenant, userId, published, context }: TLinkScope,
  destination: TLinkDestination,
  document: TContentDocument,
): Promise<TSaveRichTextLinkResult> => {
  const urlProblem = validateContentDocument(document, context)
    .filter(isErrorProblem)
    .find(({ code }) => code === CONTENT_RULE.LINK_ADDRESS);
  if (urlProblem) {
    return {
      outcome: ACTION_OUTCOME.INVALID,
      fieldErrors: { url: { reason: urlProblem.code } },
    };
  }

  const reusable = findReusableLink(published, destination, tenant.locale);
  if (reusable) {
    return { outcome: ACTION_OUTCOME.SUCCESS, linkId: reusable._id };
  }

  return createLinkDocument(tenant.id, userId, document);
};

export const linkSaveFailed = (tenantId: string, error: unknown) => {
  logger.error(CONTENT_EDITOR_LOG.RICH_TEXT_LINK_SAVE_FAILED, {
    tenantId,
    ...toLoggableError(error),
  });

  return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
};

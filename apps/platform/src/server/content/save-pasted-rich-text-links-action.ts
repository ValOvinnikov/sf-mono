'use server';

import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { invalidOutcome } from '@platform/utils/invalid-outcome/invalid-outcome';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import {
  ACTION_OUTCOME,
  isOutcomeServerError,
  isOutcomeSuccess,
} from '@shinefold/config';
import { LINK_TYPE } from '@shinefold/config/constants';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { fromEntries, unique } from 'remeda';
import { z } from 'zod';

import { linkDocumentFor } from './build-link-document';
import type { TSavePastedRichTextLinksResult } from './rich-text-link-result';
import {
  linkSaveFailed,
  loadLinkScope,
  saveLinkDocument,
  type TLinkScope,
} from './save-link-document';

const savePastedRichTextLinksInputSchema = z.object({
  tenantId: tenantIdSchema,
  urls: z.array(z.string().trim().min(1)).min(1),
});

const saveAddress = async (scope: TLinkScope, url: string) => {
  const destination = {
    linkType: LINK_TYPE.EXTERNAL,
    url,
    openInNewTab: false,
  };
  const document = await linkDocumentFor(scope.tenant, destination);

  return {
    url,
    result: document
      ? await saveLinkDocument(scope, destination, document)
      : invalidOutcome(),
  };
};

export const savePastedRichTextLinksAction = async (
  input: z.input<typeof savePastedRichTextLinksInputSchema>,
): Promise<TSavePastedRichTextLinksResult> => {
  const parsed = savePastedRichTextLinksInputSchema.safeParse(input);
  if (!parsed.success) return invalidOutcome();

  const { tenant, membership } = await requireContentEditor(
    parsed.data.tenantId,
  );
  if (tenant.isArchived) return invalidOutcome();

  try {
    const scope = await loadLinkScope(tenant, membership.userId);
    const saved = await Promise.all(
      unique(parsed.data.urls).map((url) => saveAddress(scope, url)),
    );
    if (saved.some(({ result }) => isOutcomeServerError(result))) {
      return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
    }

    return {
      outcome: ACTION_OUTCOME.SUCCESS,
      linkIds: fromEntries(
        saved.flatMap(({ url, result }) =>
          isOutcomeSuccess(result) ? [[url, result.linkId] as const] : [],
        ),
      ),
    };
  } catch (error) {
    return linkSaveFailed(tenant.id, error);
  }
};

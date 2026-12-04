'use server';

import {
  CONTENT_DRAFT_SAVE_REFUSAL,
  type TContentDraftSaveRefusal,
} from '@platform/constants/content-draft-save';
import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { GUIDE_SWITCH_FIELDS } from '@platform/constants/guide';
import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { findContentEditor } from '@platform/server/auth/require-content-editor';
import { canTakeContentAction } from '@platform/utils/content-permissions/content-permissions';
import { contentRowLanguage } from '@platform/utils/content-row-language/content-row-language';
import { guideSettingValue } from '@platform/utils/guide-setting/guide-setting';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import {
  ACTION_OUTCOME,
  type TActionResult,
  type TOutcome,
} from '@shinefold/config';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { isOneOf } from '@shinefold/utils/primitives';
import { toOutcome } from '@shinefold/utils/to-outcome';

export type TMatchGuideSettingResult =
  | TOutcome<typeof ACTION_OUTCOME.SUCCESS>
  | Exclude<
      TActionResult<
        typeof ACTION_OUTCOME.REFUSED | typeof ACTION_OUTCOME.SERVER_ERROR,
        never,
        never,
        TContentDraftSaveRefusal
      >,
      TOutcome<typeof ACTION_OUTCOME.SUCCESS>
    >;

export const matchGuideSettingAction = async (
  tenantId: string,
  pageId: string,
  field: string,
  value: boolean,
): Promise<TMatchGuideSettingResult> => {
  const refuse = (reason: TContentDraftSaveRefusal) => {
    logger.warn(CONTENT_EDITOR_LOG.MATCH_SETTING_REFUSED, {
      tenantId,
      documentId: pageId,
      reason,
    });
    return refusedOutcome(reason);
  };

  const fail = (loggable?: ReturnType<typeof toLoggableError>) => {
    logger.error(CONTENT_EDITOR_LOG.MATCH_SETTING_FAILED, {
      tenantId,
      documentId: pageId,
      ...loggable,
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  };

  const editor = await findContentEditor(tenantId);
  if (!editor) return refuse(CONTENT_DRAFT_SAVE_REFUSAL.NOT_ALLOWED);
  if (!isOneOf(GUIDE_SWITCH_FIELDS, field)) {
    return refuse(CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND);
  }

  const { tenant, membership, viewer } = editor;
  if (tenant.isArchived) return refuse(CONTENT_DRAFT_SAVE_REFUSAL.ARCHIVED);
  if (!canTakeContentAction(viewer, ADDED_PAGE_TYPE, CONTENT_ACTION.EDIT)) {
    return refuse(CONTENT_DRAFT_SAVE_REFUSAL.OWNER_ONLY);
  }

  try {
    const translations =
      await queries.contentDocuments.listContentDocumentTranslations(
        tenant.id,
        pageId,
      );
    const page = translations.find(({ id }) => id === pageId);
    if (
      !page ||
      contentRowLanguage(page.language, tenant.locale) !== tenant.locale
    ) {
      return refuse(CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND);
    }

    const saves = translations
      .filter(({ id, isInTrash }) => id !== pageId && !isInTrash)
      .map(async ({ id }) => {
        const entry = await queries.contentDocuments.getContentDocument(
          tenant.id,
          id,
          CONTENT_COPY.DRAFT,
        );
        if (
          entry?.document._type !== ADDED_PAGE_TYPE ||
          guideSettingValue(entry.document, field) === value
        ) {
          return true;
        }

        const saved = await queries.contentDocuments.saveContentDocumentDraft(
          tenant.id,
          { ...entry.document, [field]: value },
          entry.revision,
          membership.userId,
        );
        return saved.ok;
      });

    return (await Promise.all(saves)).every(Boolean)
      ? toOutcome(ACTION_OUTCOME.SUCCESS)
      : fail();
  } catch (error) {
    return fail(toLoggableError(error));
  }
};

'use server';

import { CONTENT_DOCUMENT_LOG } from '@platform/constants/content-list';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import {
  MODULE_PICKER_REFUSAL,
  type TModulePickerRefusal,
} from '@platform/constants/module-picker';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { moduleTypeLock } from '@platform/utils/content-field-lock/content-field-lock';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import { canTakeContentAction } from '@platform/utils/content-permissions/content-permissions';
import { contentTitleSchema } from '@platform/utils/content-title-schema/content-title-schema';
import { findModuleType } from '@platform/utils/module-kind-groups/module-kind-groups';
import { ACTION_OUTCOME, type TOutcome } from '@shinefold/config';
import { CONTENT_TYPE_KIND } from '@shinefold/config/constants';
import { findContentType, TITLE_FIELD } from '@shinefold/config/content-model';
import { getTranslations } from 'next-intl/server';
import { z } from 'zod';

import { buildNewKindDocument } from './build-new-kind-document';
import { admitContentDocumentAction } from './content-document-action-input';
import { saveNewContentDocument } from './save-new-content-document';

const createModuleInputSchema = z.object({
  type: z.string().min(1),
  pageTitle: contentTitleSchema.optional(),
});

type TCreateModuleInput = z.input<typeof createModuleInputSchema>;

export type TCreateModuleResult =
  | { outcome: typeof ACTION_OUTCOME.SUCCESS; id: string }
  | { outcome: typeof ACTION_OUTCOME.REFUSED; reason: TModulePickerRefusal }
  | TOutcome<typeof ACTION_OUTCOME.SERVER_ERROR>;

export type TCreateModule = (
  input: TCreateModuleInput,
) => Promise<TCreateModuleResult>;

const refused = (reason: TModulePickerRefusal): TCreateModuleResult => ({
  outcome: ACTION_OUTCOME.REFUSED,
  reason,
});

export const createModuleAction = async (
  tenantId: string,
  section: string,
  input: TCreateModuleInput,
): Promise<TCreateModuleResult> => {
  const access = await admitContentDocumentAction(tenantId, section);
  if (!access.isAdmitted) return access.refusal;

  const parsed = createModuleInputSchema.safeParse(input);
  const type = parsed.success ? findContentType(parsed.data.type) : undefined;
  if (
    !parsed.success ||
    !type ||
    !findModuleType(type.name) ||
    type.kind !== CONTENT_TYPE_KIND.DOCUMENT
  ) {
    return refused(MODULE_PICKER_REFUSAL.NOT_FOUND);
  }

  const { tenant, membership, viewer } = access.context;
  if (!canTakeContentAction(viewer, type.name, CONTENT_ACTION.CREATE)) {
    return refused(MODULE_PICKER_REFUSAL.OWNER_ONLY);
  }
  const [modelContext, t, tModel] = await Promise.all([
    buildContentModelContext(tenant),
    getTranslations('modulePicker'),
    getTranslations('contentModel'),
  ]);
  if (moduleTypeLock(type.name, modelContext)) {
    return refused(MODULE_PICKER_REFUSAL.LOCKED);
  }

  const typeTitle = tModel(contentModelCopy.typeTitle(type.name));
  const { pageTitle } = parsed.data;
  const title = pageTitle
    ? t('moduleTitle', { type: typeTitle, page: pageTitle })
    : typeTitle;

  return saveNewContentDocument({
    tenantId: tenant.id,
    userId: membership.userId,
    failureEvent: CONTENT_DOCUMENT_LOG.CREATE_FAILED,
    buildDocument: (id) =>
      buildNewKindDocument({ tenant, userId: membership.userId }, type, id, {
        [TITLE_FIELD]: title,
      }),
  });
};

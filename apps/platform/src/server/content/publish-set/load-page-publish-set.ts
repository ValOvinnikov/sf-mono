import 'server-only';

import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import {
  admitContentRevisionAction,
  findSectionDocument,
} from '@platform/server/content/admit-content-revision-action';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { inPlaceTypesOf } from '@platform/utils/content-editor-section/content-editor-section';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { sectionMembers } from '@platform/utils/section-members/section-members';
import type { TContentModelContext } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';

import { gatherPublishSet } from './gather-publish-set';
import {
  publishSetInputSchema,
  type TPublishDocumentSet,
  type TPublishSetInput,
  type TPublishSetResult,
} from './publish-set-types';

type TPagePublishAccess =
  | {
      isAdmitted: true;
      context: TTenantMembershipContext;
      input: TPublishSetInput;
    }
  | { isAdmitted: false; refusal: TPublishSetResult };

export type TPagePublishSet = {
  context: TContentModelContext;
  set: TPublishDocumentSet;
};

export const admitPagePublish = async (
  tenantId: string,
  input: TPublishSetInput,
): Promise<TPagePublishAccess> => {
  const parsed = publishSetInputSchema.safeParse(input);
  const access = await admitContentRevisionAction(
    tenantId,
    CONTENT_SECTION.PAGES,
    input,
  );
  if (!access.isAdmitted) {
    return { isAdmitted: false, refusal: refusedOutcome(access.reason) };
  }
  if (!parsed.success) {
    return {
      isAdmitted: false,
      refusal: refusedOutcome(CONTENT_PUBLISH_REFUSAL.NOT_FOUND),
    };
  }

  return { isAdmitted: true, context: access.context, input: parsed.data };
};

export const loadPagePublishSet = async (
  { tenant }: TTenantMembershipContext,
  documentId: string,
  { revision, memberRevisions }: TPublishSetInput,
): Promise<TMaybeUndefined<TPagePublishSet>> => {
  const [entry, context] = await Promise.all([
    findSectionDocument(tenant.id, CONTENT_SECTION.PAGES, documentId),
    buildContentModelContext(tenant),
  ]);
  if (!entry) return undefined;

  const set = await gatherPublishSet({
    tenant,
    root: {
      id: documentId,
      revision,
      document: entry.document,
      stored: { revision: entry.revision, updatedAt: entry.updatedAt },
    },
    members: sectionMembers(entry.document),
    memberTypes: inPlaceTypesOf(CONTENT_SECTION.PAGES),
    memberRevisions,
  });

  return { context, set };
};

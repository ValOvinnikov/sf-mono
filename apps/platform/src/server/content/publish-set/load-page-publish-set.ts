import 'server-only';

import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import {
  admitContentRevisionAction,
  findSectionDocument,
} from '@platform/server/content/admit-content-revision-action';
import type { TPublishContentRefusal } from '@platform/server/content/publish-content-result';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { inPlaceTypesOf } from '@platform/utils/content-editor-section/content-editor-section';
import type { TContentModelContext } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';

import { gatherPublishSet } from './gather-publish-set';
import { pagePublishMembers } from './page-publish-members';
import {
  publishSetInputSchema,
  type TPublishDocumentSet,
  type TPublishSetInput,
} from './publish-set-types';

type TPagePublishAccess =
  | {
      isAdmitted: true;
      context: TTenantMembershipContext;
      section: TEditableContentSection;
      input: TPublishSetInput;
    }
  | { isAdmitted: false; reason: TPublishContentRefusal };

export type TPagePublishSet = {
  context: TContentModelContext;
  set: TPublishDocumentSet;
};

export type TPublishSetTarget = {
  tenantId: string;
  section: string;
  documentId: string;
};

export const admitPagePublish = async (
  tenantId: string,
  section: string,
  input: TPublishSetInput,
): Promise<TPagePublishAccess> => {
  const parsed = publishSetInputSchema.safeParse(input);
  const access = await admitContentRevisionAction(tenantId, section, input);
  if (!access.isAdmitted) {
    return { isAdmitted: false, reason: access.reason };
  }
  if (!parsed.success) {
    return { isAdmitted: false, reason: CONTENT_PUBLISH_REFUSAL.NOT_FOUND };
  }

  return {
    isAdmitted: true,
    context: access.context,
    section: access.section,
    input: parsed.data,
  };
};

export const loadPagePublishSet = async (
  { tenant, viewer }: TTenantMembershipContext,
  section: TEditableContentSection,
  documentId: string,
  { revision, memberRevisions }: TPublishSetInput,
): Promise<TMaybeUndefined<TPagePublishSet>> => {
  const [entry, context] = await Promise.all([
    findSectionDocument(tenant.id, section, documentId),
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
    members: await pagePublishMembers(
      tenant.id,
      viewer,
      section,
      entry.document,
    ),
    memberTypes: inPlaceTypesOf(section),
    memberRevisions,
  });

  return { context, set };
};

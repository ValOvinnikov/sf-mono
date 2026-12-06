import 'server-only';

import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import {
  canTakeContentAction,
  type TContentViewer,
} from '@platform/utils/content-permissions/content-permissions';
import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import {
  publishSetMembers,
  sectionMembers,
  type TSectionMember,
} from '@platform/utils/section-members/section-members';
import { TEMPLATE_FIELD } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { uniqueBy } from 'remeda';

const templateMembers = async (
  tenantId: string,
  viewer: TContentViewer,
  page: TContentDocument,
): Promise<TSectionMember[]> => {
  const templateId = readReferenceId(page[TEMPLATE_FIELD]);
  const template =
    templateId &&
    (await queries.contentDocuments.getContentDocument(
      tenantId,
      templateId,
      CONTENT_COPY.DRAFT,
    ));
  if (
    !templateId ||
    !template ||
    !canTakeContentAction(
      viewer,
      template.document._type,
      CONTENT_ACTION.PUBLISH,
    )
  ) {
    return [];
  }

  return [
    { id: templateId, prefix: [TEMPLATE_FIELD] },
    ...sectionMembers(template.document).map(({ id, prefix }) => ({
      id,
      prefix: [TEMPLATE_FIELD, ...prefix],
    })),
  ];
};

export const pagePublishMembers = async (
  tenantId: string,
  viewer: TContentViewer,
  section: TEditableContentSection,
  document: TContentDocument,
): Promise<TSectionMember[]> =>
  section === CONTENT_SECTION.PAGES
    ? uniqueBy(
        [
          ...(await templateMembers(tenantId, viewer, document)),
          ...sectionMembers(document),
        ],
        ({ id }) => id,
      )
    : publishSetMembers(document);

import 'server-only';

import { duplicateContentDocument } from '@platform/utils/duplicate-content-document/duplicate-content-document';
import { repointSections } from '@platform/utils/section-members/section-members';
import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import { TITLE_FIELD } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { errorResult, okResult, type TResult } from '@shinefold/utils';
import { getTranslations } from 'next-intl/server';
import { indexBy, mapToObj } from 'remeda';

import { writeRefusal } from './publish-listed-documents';
import type {
  TPublishDocumentSet,
  TPublishSetMember,
  TPublishSetResult,
} from './publish-set-types';

type TSharedMembersCopy = {
  tenantId: string;
  userId: string;
  set: TPublishDocumentSet;
  sharedIds: ReadonlySet<string>;
};

const buildCopies = async (members: readonly TPublishSetMember[]) => {
  const [t, tEditor, tModel] = await Promise.all([
    getTranslations('contentEditor.publish'),
    getTranslations('contentEditor'),
    getTranslations('contentModel'),
  ]);

  return members.map((member) => {
    const id = crypto.randomUUID();
    const { document, title } = member;
    const copyTitle = t('copyTitle', {
      title: title ?? untitledContentTitle(tEditor, tModel, document._type),
    });

    return {
      originalId: member.id,
      copy: {
        ...member,
        id,
        title: copyTitle,
        document: {
          ...duplicateContentDocument(document, id),
          [TITLE_FIELD]: copyTitle,
        },
      },
    };
  });
};

export const copySharedMembers = async ({
  tenantId,
  userId,
  set: { root, members },
  sharedIds,
}: TSharedMembersCopy): Promise<
  TResult<TPublishDocumentSet, TPublishSetResult>
> => {
  if (!sharedIds.size) return okResult({ root, members });

  const pairs = await buildCopies(
    members.filter(({ id }) => sharedIds.has(id)),
  );
  const page = repointSections(
    root.document,
    mapToObj(pairs, ({ originalId, copy }) => [originalId, copy.id]),
  );
  const copied = await queries.contentDocuments.copyModulesForPage(
    tenantId,
    page,
    root.revision,
    pairs.map(({ copy }) => copy.document),
    userId,
  );
  if (!copied.ok) return errorResult(writeRefusal(copied.error));

  const stored = indexBy(
    await queries.contentDocuments.getContentDocuments(
      tenantId,
      pairs.map(({ copy }) => copy.id),
      CONTENT_COPY.DRAFT,
    ),
    ({ document }) => document._id,
  );
  const copyByOriginal = indexBy(pairs, ({ originalId }) => originalId);

  return okResult({
    root: {
      ...root,
      document: page,
      revision: copied.data.revision,
      hasDraft: true,
    },
    members: members.map((member) => {
      const copy = copyByOriginal[member.id]?.copy;

      return copy
        ? { ...copy, revision: stored[copy.id]?.revision ?? copy.revision }
        : member;
    }),
  });
};

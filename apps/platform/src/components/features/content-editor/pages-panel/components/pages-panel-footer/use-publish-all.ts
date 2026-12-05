import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { changedGuidePages } from '@platform/utils/guide/guide';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { usePublishPageFamily } from '@platform/utils/use-publish-page-family/use-publish-page-family';
import { isUndefined } from '@shinefold/utils/primitives';
import { useTransition } from 'react';
import { fromEntries } from 'remeda';

export const usePublishAll = (top: TPageTreeRow) => {
  const {
    document: { _id: openId },
    references: { tenantId },
    status,
    draftSave,
    markPublished,
  } = useContentDocumentForm();
  const publishFamily = usePublishPageFamily(tenantId, top.id);
  const [isPending, startPublishing] = useTransition();
  const changed = changedGuidePages(top, { [openId]: status });
  const isOpenChanged = changed.some(({ id }) => id === openId);

  const publish = async () => {
    const openRevision = isOpenChanged ? await draftSave.flush() : undefined;
    const unpublished = await publishFamily(
      isOpenChanged && isUndefined(openRevision)
        ? undefined
        : fromEntries(
            changed.map(({ id, revision }) => [
              id,
              id === openId ? (openRevision ?? revision) : revision,
            ]),
          ),
    );
    if (
      unpublished &&
      isOpenChanged &&
      !unpublished.some(({ id }) => id === openId)
    ) {
      markPublished();
    }
  };

  return {
    changeCount: changed.length,
    isShown: changed.some(({ id }) => id !== openId),
    isPending,
    publish: () => startPublishing(publish),
  };
};

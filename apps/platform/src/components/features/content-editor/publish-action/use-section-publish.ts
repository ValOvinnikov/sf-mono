import {
  useContentDocumentForm,
  useEditorDraftSave,
} from '@platform/components/features/content-editor/content-document-form';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import type { TPublishedSetDocument } from '@platform/server/content/publish-set/publish-set-types';
import { isLiveContentStatus } from '@platform/utils/content-document-status/content-document-status';
import { publishSetMembers } from '@platform/utils/section-members/section-members';
import type { TMaybeUndefined, TReasonValues } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';
import { isDefined, mapToObj } from 'remeda';

export const useSectionPublish = () => {
  const {
    document,
    references: { documents: referenced },
    rememberReferences,
  } = useContentDocumentForm();
  const { statuses, documents } = useEditorDraftSave();
  const sectionIds = publishSetMembers(document).map(({ id }) => id);

  const flushSections = async (): Promise<
    TMaybeUndefined<Record<string, number>>
  > => {
    const flushed = await Promise.all(
      sectionIds.flatMap((id) => {
        const handle = documents[id];

        return handle
          ? [handle.flush().then((revision) => ({ id, revision }))]
          : [];
      }),
    );
    const saved = flushed.flatMap(({ id, revision }) =>
      isDefined(revision) ? [{ id, revision }] : [],
    );

    return saved.length === flushed.length
      ? mapToObj(saved, ({ id, revision }) => [id, revision])
      : undefined;
  };

  return {
    hasSectionDraft: sectionIds.some((id) => {
      const status = statuses[id] ?? referenced[id]?.status;

      return Boolean(status && !isLiveContentStatus(status));
    }),
    flushSections,
    settleSections: (published: readonly TPublishedSetDocument[]) => {
      published.forEach(({ id, revision }) =>
        documents[id]?.settlePublished(revision),
      );
      rememberReferences(
        published.flatMap(({ id }) => {
          const candidate = referenced[id];

          return candidate
            ? [{ ...candidate, status: CONTENT_DOCUMENT_STATUS.PUBLISHED }]
            : [];
        }),
      );
    },
    noteSectionChangedElsewhere: (values: TReasonValues) => {
      const { documentId } = values;
      const handle = isString(documentId) ? documents[documentId] : undefined;
      handle?.noteChangedElsewhere(values);
      return Boolean(handle);
    },
  };
};

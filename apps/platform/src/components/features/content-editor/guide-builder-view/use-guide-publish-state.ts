import type { TUnpublishedGuidePage } from '@platform/server/content/publish-guide-result';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isUndefined } from '@shinefold/utils/primitives';
import { useRef, useState } from 'react';
import { fromEntries } from 'remeda';

export type TGuidePageSave = {
  revision: TMaybeUndefined<number>;
  hasDraft: boolean;
};

type TGuideDraftFlush = () => Promise<TMaybeUndefined<number>>;

export const useGuidePublishState = () => {
  const [unpublished, setUnpublished] = useState<
    readonly TUnpublishedGuidePage[]
  >([]);
  const [saves, setSaves] = useState<Readonly<Record<string, TGuidePageSave>>>(
    {},
  );
  const [publishRound, setPublishRound] = useState(0);
  const flushesRef = useRef(new Map<string, TGuideDraftFlush>());

  return {
    unpublished,
    clearUnpublished: () => setUnpublished([]),
    settlePublish: (pages: readonly TUnpublishedGuidePage[]) => {
      setUnpublished(pages);
      setSaves({});
      setPublishRound((round) => round + 1);
    },
    publishRound,
    saves,
    noteEdit: (pageId: string) =>
      setSaves((current) =>
        current[pageId]?.hasDraft
          ? current
          : {
              ...current,
              [pageId]: { revision: current[pageId]?.revision, hasDraft: true },
            },
      ),
    noteSave: (pageId: string, save: TGuidePageSave) =>
      setSaves((current) => ({ ...current, [pageId]: save })),
    registerFlush: (pageId: string, flush: TGuideDraftFlush) => {
      flushesRef.current.set(pageId, flush);
      return () => {
        if (flushesRef.current.get(pageId) === flush) {
          flushesRef.current.delete(pageId);
        }
      };
    },
    flushAll: async (): Promise<TMaybeUndefined<Record<string, number>>> => {
      const flushed = await Promise.all(
        [...flushesRef.current].map(
          async ([pageId, flush]) => [pageId, await flush()] as const,
        ),
      );
      return flushed.every(([, revision]) => !isUndefined(revision))
        ? fromEntries(
            flushed.flatMap(([pageId, revision]) =>
              isUndefined(revision) ? [] : [[pageId, revision] as const],
            ),
          )
        : undefined;
    },
  };
};

export type TGuidePublishState = ReturnType<typeof useGuidePublishState>;

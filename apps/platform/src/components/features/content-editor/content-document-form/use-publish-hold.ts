import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { isUndefined } from '@shinefold/utils/primitives';
import { useLayoutEffect, useRef, useState } from 'react';

type TSaveAt = (
  toSave: TContentDocument,
  atRevision: number,
) => Promise<TMaybeUndefined<number>>;

export type THeldPublish<T> = {
  publish: (revision: number) => Promise<T>;
  publishedRevision: (result: T) => TMaybeUndefined<number>;
};

type THoldContext = {
  document: TContentDocument;
  revision: number;
  flush: TSaveAt;
  save: TSaveAt;
  adoptRevision: (revision: number) => void;
};

export const usePublishHold = (document: TContentDocument) => {
  const [isPublishing, setIsPublishing] = useState(false);
  const heldRef = useRef<Promise<TMaybeUndefined<number>>>(undefined);
  const latestDocumentRef = useRef(document);

  useLayoutEffect(() => {
    latestDocumentRef.current = document;
  });

  const run = async <T>(
    { publish, publishedRevision }: THeldPublish<T>,
    { document: held, revision, flush, save, adoptRevision }: THoldContext,
  ): Promise<{ result?: T; revision: TMaybeUndefined<number> }> => {
    const flushed = await flush(held, revision);
    if (isUndefined(flushed)) return { revision: undefined };
    const result = await publish(flushed).finally(release);
    const atRevision = publishedRevision(result) ?? flushed;
    if (atRevision !== flushed) adoptRevision(atRevision);
    const latest = latestDocumentRef.current;
    if (latest === held) return { result, revision: atRevision };
    return { result, revision: await save(latest, atRevision) };
  };

  const release = () => {
    heldRef.current = undefined;
    setIsPublishing(false);
  };

  return {
    isPublishing,
    isHeld: () => !isUndefined(heldRef.current),
    awaitHold: () => heldRef.current,
    publishHeld: async <T>(
      request: THeldPublish<T>,
      context: THoldContext,
    ): Promise<TMaybeUndefined<T>> => {
      const running = run(request, context).finally(release);
      heldRef.current = running.then(
        ({ revision }) => revision,
        () => undefined,
      );
      setIsPublishing(true);
      return (await running).result;
    },
  };
};

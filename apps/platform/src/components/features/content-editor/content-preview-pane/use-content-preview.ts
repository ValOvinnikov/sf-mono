import { resolveContentPreviewAction } from '@platform/server/content/resolve-content-preview-action';
import type { TDraftPreview } from '@platform/server/draft-preview/resolve-draft-preview';
import type { TMaybeUndefined } from '@shinefold/config';
import { useEffect, useState } from 'react';

export const useContentPreview = (tenantId: string, documentId: string) => {
  const [preview, setPreview] = useState<TMaybeUndefined<TDraftPreview>>();

  useEffect(() => {
    let isCurrent = true;
    void resolveContentPreviewAction({ tenantId, documentId }).then((next) => {
      if (isCurrent) setPreview(next);
    });
    return () => {
      isCurrent = false;
    };
  }, [tenantId, documentId]);

  const fetchFrameUrl = async (): Promise<TMaybeUndefined<string>> => {
    const next = await resolveContentPreviewAction({ tenantId, documentId });
    if (next.isReady && preview?.isReady) return next.frameUrl;
    setPreview(next);
    return undefined;
  };

  return { preview, fetchFrameUrl };
};

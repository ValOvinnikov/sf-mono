import { DRAFT_PREVIEW_REFUSAL } from '@platform/constants/draft-preview';
import { resolveContentPreviewAction } from '@platform/server/content/resolve-content-preview-action';
import type { TDraftPreview } from '@platform/server/draft-preview/resolve-draft-preview';
import type { TMaybeUndefined } from '@shinefold/config';
import { useEffect, useState } from 'react';

const UNAVAILABLE_PREVIEW: TDraftPreview = {
  isReady: false,
  refusal: DRAFT_PREVIEW_REFUSAL.UNAVAILABLE,
};

const resolvePreview = (tenantId: string, documentId: string) =>
  resolveContentPreviewAction({ tenantId, documentId }).catch(
    () => UNAVAILABLE_PREVIEW,
  );

export const useContentPreview = (tenantId: string, documentId: string) => {
  const [preview, setPreview] = useState<TMaybeUndefined<TDraftPreview>>();

  useEffect(() => {
    let isCurrent = true;
    void resolvePreview(tenantId, documentId).then((next) => {
      if (isCurrent) setPreview(next);
    });
    return () => {
      isCurrent = false;
    };
  }, [tenantId, documentId]);

  const fetchFrameUrl = async (): Promise<TMaybeUndefined<string>> => {
    const next = await resolvePreview(tenantId, documentId);
    if (!preview?.isReady) {
      setPreview(next);
      return undefined;
    }
    if (next.isReady) return next.frameUrl;
    // A preview the platform cannot prepare this once keeps the draft already framed, at its scroll position.
    if (next.refusal !== DRAFT_PREVIEW_REFUSAL.UNAVAILABLE) setPreview(next);
    return undefined;
  };

  return { preview, fetchFrameUrl };
};

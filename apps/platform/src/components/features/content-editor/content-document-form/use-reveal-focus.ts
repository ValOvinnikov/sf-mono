import { toContentPathKey } from '@platform/utils/content-path/content-path';
import { revealFirstInvalidControl } from '@platform/utils/reveal-first-invalid-control/reveal-first-invalid-control';
import type { TContentPath } from '@shinefold/config/content-model';
import { useEffect, useEffectEvent, useId } from 'react';

import { useContentDocumentForm } from './content-document-form-provider';

export const useRevealFocus = (path: TContentPath): string => {
  const id = useId();
  const { revealTarget, endReveal } = useContentDocumentForm();
  const isTarget =
    revealTarget &&
    toContentPathKey(revealTarget.fieldPath) === toContentPathKey(path);
  const focus = useEffectEvent(() => {
    if (!document.getElementById(id)) return;
    revealFirstInvalidControl({ ids: [id] });
    endReveal();
  });

  useEffect(() => {
    if (!isTarget) return;

    // A list row focuses its first control when it opens, in an effect that runs after this one.
    const frame = requestAnimationFrame(focus);
    return () => cancelAnimationFrame(frame);
  }, [isTarget]);

  return id;
};

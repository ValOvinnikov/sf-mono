'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import {
  AI_SUGGEST_FIELD_PATH,
  type TAiPublishFillField,
} from '@platform/constants/post-editor';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useEffect, useRef, useState } from 'react';
import { isDefined } from 'remeda';

const useIsTyping = () => {
  const isTypingRef = useRef(false);

  useEffect(() => {
    const typed = () => {
      isTypingRef.current = true;
    };
    const moved = () => {
      isTypingRef.current = false;
    };
    document.addEventListener('input', typed, true);
    document.addEventListener('focusin', moved, true);
    return () => {
      document.removeEventListener('input', typed, true);
      document.removeEventListener('focusin', moved, true);
    };
  }, []);

  return isTypingRef;
};

export const useAiReview = (toReview: readonly TAiPublishFillField[]) => {
  const { revealField } = useContentDocumentForm();
  const [isReviewing, setIsReviewing] = useState(false);
  const isTypingRef = useIsTyping();
  const [next] = toReview;
  const reviewed = isReviewing ? next : undefined;
  const revealedRef = useRef<TMaybeUndefined<TAiPublishFillField>>(undefined);
  const reveal = (field: TMaybeUndefined<TAiPublishFillField>) => {
    revealedRef.current = field;
    if (isDefined(field)) revealField(AI_SUGGEST_FIELD_PATH[field]);
  };

  useEffect(() => {
    if (reviewed === revealedRef.current) return;
    if (isTypingRef.current) revealedRef.current = reviewed;
    else reveal(reviewed);
  });

  return {
    start: () => {
      setIsReviewing(true);
      reveal(next);
    },
  };
};

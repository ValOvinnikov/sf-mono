'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import type { TContentPath } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useEffect, useEffectEvent } from 'react';

type TRevealInPlaceProps = {
  path: TMaybeUndefined<TContentPath>;
};

export const RevealInPlace = ({ path }: TRevealInPlaceProps) => {
  const { revealField } = useContentDocumentForm();
  const reveal = useEffectEvent((target: TContentPath) => revealField(target));

  useEffect(() => {
    if (path) reveal(path);
  }, [path]);

  return null;
};

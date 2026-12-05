import { useRevealOpen } from '@platform/components/features/content-editor/content-document-form';
import { useContentField } from '@platform/components/features/content-editor/content-document-form/use-content-field';
import { startsWithContentPath } from '@platform/utils/content-path/content-path';
import type { TContentPath } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useState } from 'react';

export const useMenuField = (path: TContentPath, singleKey?: string) => {
  const field = useContentField(path);
  const [revealPath, setRevealPath] = useState<TMaybeUndefined<TContentPath>>();

  useRevealOpen((fieldPath, innerPath) => {
    const revealed = [...fieldPath, ...innerPath];
    if (!startsWithContentPath(revealed, path)) return;
    const inner = revealed.slice(path.length);
    setRevealPath(singleKey ? [{ _key: singleKey }, ...inner] : inner);
  });

  return { field, revealPath };
};

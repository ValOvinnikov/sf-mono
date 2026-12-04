'use client';

import { useRevealOpen } from '@platform/components/features/content-editor/content-document-form';
import {
  isMemberSegment,
  toContentPathKey,
} from '@platform/utils/content-path/content-path';
import type { TContentPath } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useContext, useState } from 'react';

import type { TModuleSection } from './module-section';
import { ModuleSectionFocusContext } from './module-section-focus-context';

type TRevealedSection = { key: string; path: TContentPath };

export const useOpenModuleSection = (
  path: TContentPath,
  sections: readonly TModuleSection[],
) => {
  const focusModule = useContext(ModuleSectionFocusContext);
  const [openKey, setOpenKey] = useState<TMaybeUndefined<string>>();
  const [openedKeys, setOpenedKeys] = useState<readonly string[]>([]);
  const [revealed, setRevealed] = useState<TMaybeUndefined<TRevealedSection>>();

  const open = (
    section: TMaybeUndefined<Pick<TModuleSection, 'key' | 'id'>>,
  ) => {
    setOpenKey(section?.key);
    focusModule(section?.id);
    if (section && !openedKeys.includes(section.key)) {
      setOpenedKeys([...openedKeys, section.key]);
    }
  };

  useRevealOpen((fieldPath, innerPath) => {
    const [member, ...inner] = innerPath;
    const isOwnMember =
      member &&
      isMemberSegment(member) &&
      toContentPathKey(fieldPath) === toContentPathKey(path);
    const section = isOwnMember
      ? sections.find(({ key }) => member._key === key)
      : undefined;
    if (!section) return;
    open(section);
    setRevealed({ key: section.key, path: inner });
  });

  return { openKey, openedKeys, revealed, open };
};

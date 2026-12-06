'use client';

import { useRevealOpen } from '@platform/components/features/content-editor/content-document-form';
import { useOpenListRows } from '@platform/components/features/content-editor/fields/sortable-list-field';
import {
  isMemberSegment,
  toContentPathKey,
} from '@platform/utils/content-path/content-path';
import type { TContentPath } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useContext, useState } from 'react';

import type { TModuleSection } from './module-section';
import { ModuleSectionFocusContext } from './module-section-focus-context';
import { ModuleSectionPanelContext } from './module-section-panel-context';

type TRevealedSection = { key: string; path: TContentPath };

export const useOpenModuleSection = (
  path: TContentPath,
  sections: readonly TModuleSection[],
) => {
  const focusModule = useContext(ModuleSectionFocusContext);
  const panel = useContext(ModuleSectionPanelContext);
  const rows = useOpenListRows(() => focusModule(undefined));
  const [revealed, setRevealed] = useState<TMaybeUndefined<TRevealedSection>>();

  const open = (
    section: TMaybeUndefined<Pick<TModuleSection, 'key' | 'id'>>,
    revealPath?: TContentPath,
  ) => {
    focusModule(section?.id);
    if (panel) {
      panel.open(section?.key, revealPath);
      return;
    }
    rows.open(section?.key);
    if (section && revealPath) {
      setRevealed({ key: section.key, path: revealPath });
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
    open(section, inner);
  });

  return {
    rows,
    revealed,
    open,
    openKey: panel ? panel.openKey : rows.openKey,
    hasInlinePanel: !panel,
  };
};

'use client';

import {
  ContentEditorView,
  type TContentEditorViewProps,
} from '@platform/components/features/content-editor/content-editor-view';
import { ModuleSectionUsesContext } from '@platform/components/features/content-editor/fields/module-sections-field';
import type { ReactNode } from 'react';

import { PageEditorCards } from './components/page-editor-cards/page-editor-cards';

type TPageEditorViewProps = Omit<TContentEditorViewProps, 'children'> & {
  templateSections: ReactNode;
  moduleUses: Record<string, number>;
};

export const PageEditorView = ({
  templateSections,
  moduleUses,
  ...viewProps
}: TPageEditorViewProps) => (
  <ContentEditorView {...viewProps}>
    <ModuleSectionUsesContext value={moduleUses}>
      <PageEditorCards templateSections={templateSections} />
    </ModuleSectionUsesContext>
  </ContentEditorView>
);

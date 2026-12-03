'use client';

import { ModuleSectionUsesContext } from '@platform/components/features/content-editor/fields/module-sections-field';
import type { ReactNode } from 'react';

import { PageEditorCards } from './components/page-editor-cards/page-editor-cards';

type TPageEditorViewProps = {
  templateSections: ReactNode;
  moduleUses: Record<string, number>;
};

export const PageEditorView = ({
  templateSections,
  moduleUses,
}: TPageEditorViewProps) => (
  <ModuleSectionUsesContext value={moduleUses}>
    <PageEditorCards templateSections={templateSections} />
  </ModuleSectionUsesContext>
);

'use client';

import { ListRowOverlay } from '@platform/components/features/content-editor/fields/sortable-list-field';
import { SortableRows } from '@platform/components/shared/sortable-rows';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { hasLength } from '@shinefold/utils/primitives';

import { ModuleSectionRow } from './components/module-section-row/module-section-row';
import type { TModuleSection } from './module-section';
import { moduleSectionsFieldVariants } from './module-sections-field-variants';

type TModuleSectionsFieldProps = {
  label: string;
  sections: readonly TModuleSection[];
  onMove: (from: number, to: number) => void;
  onRemove: (key: string) => void;
  isReadOnly: boolean;
};

export const ModuleSectionsField = ({
  label,
  sections,
  onMove,
  onRemove,
  isReadOnly,
}: TModuleSectionsFieldProps) => {
  if (!hasLength(sections)) {
    return null;
  }

  const titleOf = (key: string) =>
    sections.find((section) => section.key === key)?.title ?? '';

  return (
    <SortableRows
      ids={sections.map(({ key }) => key)}
      titleOf={titleOf}
      onMove={onMove}
      renderOverlay={(key) => <ListRowOverlay title={titleOf(key)} />}
    >
      <ul
        role={ARIA_ROLE.LIST}
        aria-label={label}
        className={moduleSectionsFieldVariants()}
      >
        {sections.map((section, index) => (
          <ModuleSectionRow
            key={section.key}
            section={section}
            position={{ index, total: sections.length }}
            onRemove={() => onRemove(section.key)}
            isReadOnly={isReadOnly}
          />
        ))}
      </ul>
    </SortableRows>
  );
};

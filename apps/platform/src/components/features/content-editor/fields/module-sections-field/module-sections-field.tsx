'use client';

import { useEditorDraftSave } from '@platform/components/features/content-editor/content-document-form';
import { InPlaceDocument } from '@platform/components/features/content-editor/fields/in-place-document';
import {
  ListRow,
  ListRowOverlay,
} from '@platform/components/features/content-editor/fields/sortable-list-field';
import { SortableRows } from '@platform/components/shared/sortable-rows';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useContext, useState } from 'react';

import type { TModuleSection } from './module-section';
import { ModuleSectionFocusContext } from './module-section-focus-context';
import { moduleSectionRowMember } from './module-section-row-member';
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
  const t = useTranslations('moduleSectionsField');
  const { statuses } = useEditorDraftSave();
  const focusModule = useContext(ModuleSectionFocusContext);
  const [openKey, setOpenKey] = useState<TMaybeUndefined<string>>();

  if (!hasLength(sections)) {
    return null;
  }

  const titleOf = (key: string) =>
    sections.find((section) => section.key === key)?.title ?? '';

  const open = (section: TMaybeUndefined<TModuleSection>) => {
    setOpenKey(section?.key);
    focusModule(section?.id);
  };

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
          <ListRow
            key={section.key}
            member={moduleSectionRowMember(
              section,
              t('usedOn', { count: section.useCount }),
              statuses[section.id],
            )}
            position={{ index, total: sections.length }}
            isOpen={openKey === section.key}
            onOpenChange={(isOpen) => open(isOpen ? section : undefined)}
            remove={{
              label: t('remove'),
              onRemove: () => {
                if (openKey === section.key) open(undefined);
                onRemove(section.key);
              },
            }}
            isReadOnly={isReadOnly}
          >
            <InPlaceDocument documentId={section.id} />
          </ListRow>
        ))}
      </ul>
    </SortableRows>
  );
};

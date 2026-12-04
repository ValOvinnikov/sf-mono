'use client';

import {
  useEditorDraftSave,
  useRevealOpen,
} from '@platform/components/features/content-editor/content-document-form';
import { InPlaceDocument } from '@platform/components/features/content-editor/fields/in-place-document';
import {
  ListRow,
  ListRowOverlay,
} from '@platform/components/features/content-editor/fields/sortable-list-field';
import type { TModulePickerChoice } from '@platform/components/features/content-editor/module-picker';
import { SortableRows } from '@platform/components/shared/sortable-rows';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { CONTENT_DRAFT_SAVE_STATE } from '@platform/constants/content-draft-save';
import {
  isMemberSegment,
  toContentPathKey,
} from '@platform/utils/content-path/content-path';
import type { TContentPath } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useContext, useState } from 'react';

import {
  ModuleSectionAdd,
  type TModuleSectionAddProps,
} from './components/module-section-add/module-section-add';
import type { TModuleSection } from './module-section';
import { ModuleSectionFocusContext } from './module-section-focus-context';
import { moduleSectionRowMember } from './module-section-row-member';
import { moduleSectionsFieldVariants } from './module-sections-field-variants';

type TRevealedSection = { key: string; path: TContentPath };

type TModuleSectionsFieldProps = {
  path: TContentPath;
  label: string;
  sections: readonly TModuleSection[];
  onMove: (from: number, to: number) => void;
  onRemove: (key: string) => void;
  add: Pick<TModuleSectionAddProps, 'types' | 'placedOnceTypes'> & {
    onAdd: (choice: TModulePickerChoice) => TMaybeUndefined<string>;
  };
  isReadOnly: boolean;
};

export const ModuleSectionsField = ({
  path,
  label,
  sections,
  onMove,
  onRemove,
  add,
  isReadOnly,
}: TModuleSectionsFieldProps) => {
  const t = useTranslations('moduleSectionsField');
  const { statuses, combined } = useEditorDraftSave();
  const focusModule = useContext(ModuleSectionFocusContext);
  const [openKey, setOpenKey] = useState<TMaybeUndefined<string>>();
  const [openedKeys, setOpenedKeys] = useState<readonly string[]>([]);
  const [revealed, setRevealed] = useState<TMaybeUndefined<TRevealedSection>>();
  const { root, list } = moduleSectionsFieldVariants();

  const titleOf = (key: string) =>
    sections.find((section) => section.key === key)?.title ?? '';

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

  const removeSection = async ({ key }: TModuleSection) => {
    const isSaved = combined.state === CONTENT_DRAFT_SAVE_STATE.SAVED;
    if (!isSaved && !(await combined.saveNow())) return;
    if (openKey === key) open(undefined);
    onRemove(key);
  };

  const addSection = (choice: TModulePickerChoice) => {
    const key = add.onAdd(choice);
    if (key) open({ key, id: choice.id });
  };

  return (
    <div className={root()}>
      {hasLength(sections) && (
        <SortableRows
          ids={sections.map(({ key }) => key)}
          titleOf={titleOf}
          onMove={onMove}
          renderOverlay={(key) => <ListRowOverlay title={titleOf(key)} />}
        >
          <ul role={ARIA_ROLE.LIST} aria-label={label} className={list()}>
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
                  onRemove: () => void removeSection(section),
                }}
                isReadOnly={isReadOnly}
                isPanelKeptMounted={true}
              >
                {openedKeys.includes(section.key) && (
                  <InPlaceDocument
                    documentId={section.id}
                    revealPath={
                      revealed?.key === section.key ? revealed.path : undefined
                    }
                  />
                )}
              </ListRow>
            ))}
          </ul>
        </SortableRows>
      )}
      {!isReadOnly && (
        <ModuleSectionAdd
          types={add.types}
          placedOnceTypes={add.placedOnceTypes}
          excludedIds={new Set(sections.map(({ id }) => id))}
          onAdd={addSection}
        />
      )}
    </div>
  );
};

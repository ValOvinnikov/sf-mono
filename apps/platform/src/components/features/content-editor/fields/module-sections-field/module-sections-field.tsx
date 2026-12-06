'use client';

import {
  useContentDocumentForm,
  useEditorDraftSave,
} from '@platform/components/features/content-editor/content-document-form';
import { InPlaceDocument } from '@platform/components/features/content-editor/fields/in-place-document';
import {
  ListRow,
  ListRowOverlay,
} from '@platform/components/features/content-editor/fields/sortable-list-field';
import type { TModulePickerChoice } from '@platform/components/features/content-editor/module-picker';
import { SortableRows } from '@platform/components/shared/sortable-rows';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { useViewOnlySection } from '@platform/context/content-viewer-provider';
import type { TContentPath } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import {
  ModuleSectionAdd,
  type TModuleSectionAddProps,
} from './components/module-section-add/module-section-add';
import type { TModuleSection } from './module-section';
import { moduleSectionRowMember } from './module-section-row-member';
import { moduleSectionsFieldVariants } from './module-sections-field-variants';
import { useOpenModuleSection } from './use-open-module-section';

type TModuleSectionsFieldProps = {
  path: TContentPath;
  label: string;
  sections: readonly TModuleSection[];
  onMove?: (from: number, to: number) => void;
  remove: { label: string; onRemove: (key: string) => void };
  add?: Pick<
    TModuleSectionAddProps,
    'types' | 'placedOnceTypes' | 'trigger'
  > & {
    onAdd: (choice: TModulePickerChoice) => TMaybeUndefined<string>;
  };
  isReadOnly: boolean;
};

const keepOrder = () => undefined;

export const ModuleSectionsField = ({
  path,
  label,
  sections,
  onMove,
  remove,
  add,
  isReadOnly,
}: TModuleSectionsFieldProps) => {
  const t = useTranslations('moduleSectionsField');
  const { statuses } = useEditorDraftSave();
  const { document } = useContentDocumentForm();
  const isViewOnly = Boolean(useViewOnlySection(document._type));
  const { rows, revealed, open, openKey, hasInlinePanel } =
    useOpenModuleSection(path, sections);
  const { root, list } = moduleSectionsFieldVariants();

  const titleOf = (key: string) =>
    sections.find((section) => section.key === key)?.title ?? '';

  const removeSection = ({ key }: TModuleSection) =>
    rows.removeAfterSaving(key, () => remove.onRemove(key));

  const addSection = (choice: TModulePickerChoice) => {
    const key = add?.onAdd(choice);
    if (key) open({ key, id: choice.id });
  };

  return (
    <div className={root()}>
      {hasLength(sections) && (
        <SortableRows
          ids={sections.map(({ key }) => key)}
          titleOf={titleOf}
          onMove={onMove ?? keepOrder}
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
                disclosure={{
                  isOpen: openKey === section.key,
                  onOpenChange: (isOpen) => open(isOpen ? section : undefined),
                }}
                remove={{
                  label: remove.label,
                  onRemove: () => void removeSection(section),
                }}
                mode={{
                  isReadOnly,
                  isReorderable: Boolean(onMove),
                  isPanelKeptMounted: true,
                  isOpenable: !isViewOnly,
                  hasInlinePanel,
                }}
              >
                {hasInlinePanel && rows.hasOpened(section.key) && (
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
      {add && !isReadOnly && (
        <ModuleSectionAdd
          types={add.types}
          placedOnceTypes={add.placedOnceTypes}
          excludedIds={new Set(sections.map(({ id }) => id))}
          trigger={add.trigger}
          onAdd={addSection}
        />
      )}
    </div>
  );
};

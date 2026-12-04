'use client';

import {
  useContentDocumentForm,
  useEditorDraftSave,
} from '@platform/components/features/content-editor/content-document-form';
import { useContentField } from '@platform/components/features/content-editor/content-document-form/use-content-field';
import { InPlaceDocument } from '@platform/components/features/content-editor/fields/in-place-document';
import {
  ModuleSectionFocusContext,
  ModuleSectionUsesContext,
} from '@platform/components/features/content-editor/fields/module-sections-field';
import { moduleSectionRowMember } from '@platform/components/features/content-editor/fields/module-sections-field/module-section-row-member';
import {
  ListRow,
  ListRowOverlay,
} from '@platform/components/features/content-editor/fields/sortable-list-field';
import { ModulePicker } from '@platform/components/features/content-editor/module-picker';
import { SortableRows } from '@platform/components/shared/sortable-rows';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { CONTENT_DRAFT_SAVE_STATE } from '@platform/constants/content-draft-save';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import {
  isReferenceField,
  readReferenceId,
  toReferenceValue,
} from '@platform/utils/reference-value/reference-value';
import { HERO_FIELD } from '@shinefold/config/content-model';
import { useTranslations } from 'next-intl';
import { useContext, useState } from 'react';

import { TemplateHeroEmpty } from './template-hero-empty';

const NO_IDS: ReadonlySet<string> = new Set();

export const TemplateHeroField = ({ kindPlural }: { kindPlural: string }) => {
  const t = useTranslations('templateEditor');
  const tModel = useTranslations('contentModel');
  const tSections = useTranslations('moduleSectionsField');
  const field = useContentField([HERO_FIELD]);
  const {
    references: { documents },
  } = useContentDocumentForm();
  const { statuses, combined } = useEditorDraftSave();
  const uses = useContext(ModuleSectionUsesContext);
  const focusModule = useContext(ModuleSectionFocusContext);
  const [isOpen, setIsOpen] = useState(false);
  const [isPicking, setIsPicking] = useState(false);
  const heroId = readReferenceId(field?.value);

  if (!field || !isReferenceField(field.valueField)) return null;

  const { valueField, setValue, isReadOnly } = field;
  const open = (nextIsOpen: boolean) => {
    setIsOpen(nextIsOpen);
    focusModule(nextIsOpen ? heroId : undefined);
  };
  const remove = async () => {
    const isSaved = combined.state === CONTENT_DRAFT_SAVE_STATE.SAVED;
    if (!isSaved && !(await combined.saveNow())) return;
    open(false);
    setValue(undefined);
  };

  if (!heroId) {
    return (
      <>
        <TemplateHeroEmpty
          kindPlural={kindPlural}
          onChoose={isReadOnly ? undefined : () => setIsPicking(true)}
        />
        <ModulePicker
          isOpen={isPicking}
          onClose={() => setIsPicking(false)}
          acceptedTypes={valueField.to}
          excludedIds={NO_IDS}
          placedOnceTypes={NO_IDS}
          onAdd={({ id }) => {
            setValue(toReferenceValue(id, valueField));
            setIsOpen(true);
            focusModule(id);
          }}
        />
      </>
    );
  }

  const hero = documents[heroId];
  const kindName = hero ? tModel(contentModelCopy.typeTitle(hero.type)) : '';
  const section = {
    key: heroId,
    id: heroId,
    title: hero?.title ?? kindName,
    kindName,
    useCount: uses[heroId] ?? 0,
    problem: undefined,
    status: hero?.status,
  };

  return (
    <SortableRows
      ids={[heroId]}
      titleOf={() => section.title}
      onMove={() => undefined}
      renderOverlay={() => <ListRowOverlay title={section.title} />}
    >
      <ul role={ARIA_ROLE.LIST} aria-label={t('hero')}>
        <ListRow
          member={moduleSectionRowMember(
            section,
            tSections('usedOn', { count: section.useCount }),
            statuses[heroId],
          )}
          position={{ index: 0, total: 1 }}
          isOpen={isOpen}
          onOpenChange={open}
          remove={{ label: t('removeHero'), onRemove: () => void remove() }}
          isReadOnly={isReadOnly}
          isReorderable={false}
          isPanelKeptMounted={true}
        >
          {isOpen && <InPlaceDocument documentId={heroId} />}
        </ListRow>
      </ul>
    </SortableRows>
  );
};

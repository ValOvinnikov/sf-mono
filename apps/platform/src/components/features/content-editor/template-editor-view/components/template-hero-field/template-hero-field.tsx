'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { useContentField } from '@platform/components/features/content-editor/content-document-form/use-content-field';
import {
  ModuleSectionsField,
  useModuleSectionOf,
} from '@platform/components/features/content-editor/fields/module-sections-field';
import {
  isReferenceField,
  readReferenceId,
  toReferenceValue,
} from '@platform/utils/reference-value/reference-value';
import { HERO_FIELD } from '@shinefold/config/content-model';
import { useTranslations } from 'next-intl';

import { TemplateHeroEmpty } from './template-hero-empty';

const NO_TYPES: ReadonlySet<string> = new Set();

type TTemplateHeroFieldProps = {
  kindPlural: string;
};

export const TemplateHeroField = ({ kindPlural }: TTemplateHeroFieldProps) => {
  const t = useTranslations('templateEditor');
  const field = useContentField([HERO_FIELD]);
  const {
    references: { documents },
  } = useContentDocumentForm();
  const sectionOf = useModuleSectionOf();
  const heroId = readReferenceId(field?.value);

  if (!field || !isReferenceField(field.valueField)) return null;

  const { valueField, setValue, isReadOnly } = field;

  if (!heroId && isReadOnly) {
    return <TemplateHeroEmpty kindPlural={kindPlural} onChoose={undefined} />;
  }

  return (
    <ModuleSectionsField
      path={[HERO_FIELD]}
      label={t('hero')}
      sections={
        heroId
          ? [
              sectionOf({
                key: heroId,
                id: heroId,
                type: documents[heroId]?.type,
                problem: undefined,
              }),
            ]
          : []
      }
      remove={{
        label: t('removeHero'),
        onRemove: () => setValue(undefined),
      }}
      add={
        heroId
          ? undefined
          : {
              types: valueField.to,
              placedOnceTypes: NO_TYPES,
              trigger: (choose) => (
                <TemplateHeroEmpty kindPlural={kindPlural} onChoose={choose} />
              ),
              onAdd: ({ id }) => {
                setValue(toReferenceValue(id, valueField));
                return id;
              },
            }
      }
      isReadOnly={isReadOnly}
    />
  );
};

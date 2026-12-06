'use client';

import {
  type TContentFieldAssist,
  useContentDocumentForm,
} from '@platform/components/features/content-editor/content-document-form';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { toFormFieldProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/form-field-props';
import { ReferenceCombobox } from '@platform/components/features/content-editor/fields/reference-combobox';
import { FormField } from '@platform/components/shared/form-field';
import { pageTypeKind } from '@platform/utils/page-kind/page-kind';
import {
  type TReferenceCandidate,
  type TReferenceSource,
} from '@platform/utils/reference-candidate/reference-candidate';
import { useReferenceCopy } from '@platform/utils/use-reference-copy/use-reference-copy';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { ReferenceChip } from './components/reference-chip/reference-chip';
import { referenceListFieldVariants } from './reference-list-field-variants';

export type TChosenReference = {
  key: string;
  id: string;
};

export type TReferenceListFieldProps = Pick<
  TFieldKindProps,
  'copy' | 'access'
> & {
  source: TReferenceSource;
  chosen: readonly TChosenReference[];
  onAdd: (candidate: TReferenceCandidate) => void;
  onRemove: (key: string) => void;
  assist?: TContentFieldAssist;
};

export const ReferenceListField = ({
  source,
  chosen,
  onAdd,
  onRemove,
  copy,
  access,
  assist,
}: TReferenceListFieldProps) => {
  const t = useTranslations('contentDocumentForm.reference');
  const { references } = useContentDocumentForm();
  const { targetName, titleOf } = useReferenceCopy();
  const name = targetName(source.types, copy.label);
  const addOneKey = `addOne.${source.types.join()}`;
  const isReadOnly = access.isReadOnly || Boolean(assist?.control.isReadOnly);
  const isRemovable = !isReadOnly && !access.lockReason;
  const { chipList } = referenceListFieldVariants();

  return (
    <FormField {...toFormFieldProps(copy, access, false, assist)}>
      <ReferenceCombobox
        source={source}
        chosen={null}
        onChoose={(candidate) => {
          if (!candidate) return;
          onAdd(candidate);
          assist?.onType();
        }}
        copy={{
          placeholder: t.has(addOneKey)
            ? t(addOneKey)
            : t('add', { type: name }),
          targetName: name,
        }}
        access={{ ...access, isReadOnly }}
        tint={assist?.control.tint}
        list={{
          hiddenIds: new Set(chosen.map(({ id }) => id)),
          chips: hasLength(chosen) && (
            <ul className={chipList()}>
              {chosen.map(({ key, id }) => {
                const document = references.documents[id];

                return (
                  <ReferenceChip
                    key={key}
                    title={
                      document
                        ? titleOf(document)
                        : t('deleted', { type: name })
                    }
                    pageKind={document && pageTypeKind(document.type)}
                    isDeleted={!document}
                    isRemovable={isRemovable}
                    onRemove={() => onRemove(key)}
                  />
                );
              })}
            </ul>
          ),
        }}
      />
    </FormField>
  );
};

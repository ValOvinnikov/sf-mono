'use client';

import {
  type TContentFieldAssist,
  useContentDocumentForm,
} from '@platform/components/features/content-editor/content-document-form';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { toFormFieldProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/form-field-props';
import { ReferenceCombobox } from '@platform/components/features/content-editor/fields/reference-combobox';
import { Button } from '@platform/components/shared/button';
import { FormField } from '@platform/components/shared/form-field';
import { BUTTON_VARIANT } from '@platform/constants/button';
import {
  type TReferenceCandidate,
  type TReferenceSource,
} from '@platform/utils/reference-candidate/reference-candidate';
import { useReferenceCopy } from '@platform/utils/use-reference-copy/use-reference-copy';
import { SIZE } from '@shinefold/config';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

import { DeletedReferenceNote } from './components/deleted-reference-note/deleted-reference-note';

export type TReferenceFieldProps = Pick<TFieldKindProps, 'copy' | 'access'> & {
  source: TReferenceSource;
  chosenId: TMaybeUndefined<string>;
  isRequired: boolean;
  onChoose: (candidate: TMaybeNull<TReferenceCandidate>) => void;
  assist?: TContentFieldAssist;
};

export const ReferenceField = ({
  source,
  chosenId,
  isRequired,
  onChoose,
  copy,
  access,
  assist,
}: TReferenceFieldProps) => {
  const t = useTranslations('contentDocumentForm.reference');
  const { references } = useContentDocumentForm();
  const { targetName } = useReferenceCopy();
  const chosen = (chosenId && references.documents[chosenId]) || null;
  const name = targetName(source.types, copy.label);
  const canClear =
    Boolean(chosenId) &&
    !isRequired &&
    !access.isReadOnly &&
    !access.lockReason &&
    !assist?.control.tint;
  const choose = (candidate: TMaybeNull<TReferenceCandidate>) => {
    onChoose(candidate);
    assist?.onType();
  };

  return (
    <FormField
      {...toFormFieldProps(copy, access, false, assist)}
      actions={
        assist?.actions ||
        (canClear && (
          <Button
            size={SIZE.XS}
            variant={BUTTON_VARIANT.SECONDARY}
            onClick={() => choose(null)}
          >
            {t('clear')}
          </Button>
        ))
      }
    >
      <ReferenceCombobox
        source={source}
        chosen={chosen}
        onChoose={choose}
        copy={{ placeholder: t('choose', { type: name }), targetName: name }}
        access={{
          ...access,
          isReadOnly: access.isReadOnly || Boolean(assist?.control.isReadOnly),
        }}
        tint={assist?.control.tint}
      />
      {chosenId && !chosen && (
        <DeletedReferenceNote>
          {t('deleted', { type: name })}
        </DeletedReferenceNote>
      )}
    </FormField>
  );
};

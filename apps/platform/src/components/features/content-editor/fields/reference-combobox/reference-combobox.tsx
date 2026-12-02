'use client';

import { Combobox } from '@base-ui/react/combobox';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { useFormFieldControl } from '@platform/components/shared/form-field';
import { Icon } from '@platform/components/shared/icon';
import type { TReferenceCandidate } from '@platform/utils/reference-candidate/reference-candidate';
import {
  type TReferenceSource,
  useReferenceCandidates,
} from '@platform/utils/use-reference-candidates/use-reference-candidates';
import { useReferenceCopy } from '@platform/utils/use-reference-copy/use-reference-copy';
import { ICONS } from '@shinefold/config';
import type { TMaybeNull } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { ReferenceCandidatePopup } from './components/reference-candidate-popup/reference-candidate-popup';
import { referenceComboboxVariants } from './reference-combobox-variants';

type TReferenceComboboxCopy = {
  placeholder: string;
  targetName: string;
};

export type TReferenceComboboxProps = {
  source: TReferenceSource;
  chosen: TMaybeNull<TReferenceCandidate>;
  hiddenIds?: ReadonlySet<string>;
  onChoose: (candidate: TMaybeNull<TReferenceCandidate>) => void;
  copy: TReferenceComboboxCopy;
  access: TFieldKindProps['access'];
};

export const ReferenceCombobox = ({
  source,
  chosen,
  hiddenIds,
  onChoose,
  copy: { placeholder, targetName },
  access: { isReadOnly, lockReason },
}: TReferenceComboboxProps) => {
  const t = useTranslations('contentDocumentForm.reference');
  const { describedBy } = useFormFieldControl();
  const { kindOf, titleOf } = useReferenceCopy();
  const { candidates, isLoading, load } = useReferenceCandidates(source);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const isLocked = Boolean(lockReason);
  const isInert = isLocked || isReadOnly;
  const items = (candidates ?? (chosen ? [chosen] : [])).filter(
    ({ id }) => !hiddenIds?.has(id),
  );
  const { group, input, adornments, kind, trigger } = referenceComboboxVariants(
    { isInert },
  );

  return (
    <Combobox.Root<TReferenceCandidate>
      items={items}
      value={chosen}
      onValueChange={onChoose}
      itemToStringLabel={titleOf}
      isItemEqualToValue={(item, value) => item.id === value.id}
      open={isOpen}
      onOpenChange={(isOpening, eventDetails) => {
        if (isOpening && isInert) {
          eventDetails.cancel();
          return;
        }
        setIsOpen(isOpening);
        setQuery('');
        if (isOpening) load();
      }}
      inputValue={isOpen ? query : ((chosen && titleOf(chosen)) ?? '')}
      onInputValueChange={setQuery}
      readOnly={isInert}
    >
      <Combobox.InputGroup className={group()}>
        <Combobox.Input
          placeholder={placeholder}
          aria-describedby={describedBy}
          aria-disabled={isLocked || undefined}
          className={input()}
        />
        <span className={adornments()}>
          {chosen && !isOpen && (
            <span className={kind()} aria-hidden={true}>
              {kindOf(chosen.type)}
            </span>
          )}
          <Combobox.Trigger aria-label={placeholder} className={trigger()}>
            <Icon name={ICONS.CHEVRON_DOWN} />
          </Combobox.Trigger>
        </span>
      </Combobox.InputGroup>
      <ReferenceCandidatePopup
        isLoading={isLoading}
        loadingLabel={t('loading')}
        emptyMessage={
          hasLength(query)
            ? t('noMatch', { type: targetName, search: query })
            : t('noCandidates', { type: targetName })
        }
      />
    </Combobox.Root>
  );
};

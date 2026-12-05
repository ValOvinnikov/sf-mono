'use client';

import { Combobox } from '@base-ui/react/combobox';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { PageKindGlyph } from '@platform/components/features/content-editor/page-kind-glyph';
import { useFormFieldControl } from '@platform/components/shared/form-field';
import { Icon } from '@platform/components/shared/icon';
import { CONTENT_GLYPH_SIZE } from '@platform/constants/content-glyph';
import type { TFieldTint } from '@platform/constants/field-tint';
import { pageTypeKind } from '@platform/utils/page-kind/page-kind';
import type {
  TReferenceCandidate,
  TReferenceSource,
} from '@platform/utils/reference-candidate/reference-candidate';
import { typeInSentence } from '@platform/utils/type-in-sentence/type-in-sentence';
import { useReferenceCopy } from '@platform/utils/use-reference-copy/use-reference-copy';
import { ICONS } from '@shinefold/config';
import type { TMaybeNull } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useState, type ReactNode } from 'react';

import { ReferenceCandidatePopup } from './components/reference-candidate-popup/reference-candidate-popup';
import { referenceComboboxVariants } from './reference-combobox-variants';
import { useReferenceCandidates } from './use-reference-candidates';

type TReferenceComboboxCopy = {
  placeholder: string;
  targetName: string;
};

type TReferenceComboboxList = {
  hiddenIds: ReadonlySet<string>;
  chips: ReactNode;
};

export type TReferenceComboboxProps = {
  source: TReferenceSource;
  chosen: TMaybeNull<TReferenceCandidate>;
  onChoose: (candidate: TMaybeNull<TReferenceCandidate>) => void;
  copy: TReferenceComboboxCopy;
  access: TFieldKindProps['access'];
  list?: TReferenceComboboxList;
  tint?: TFieldTint;
};

export const ReferenceCombobox = ({
  source,
  chosen,
  onChoose,
  copy: { placeholder, targetName },
  access: { isReadOnly, lockReason },
  list,
  tint,
}: TReferenceComboboxProps) => {
  const t = useTranslations('contentDocumentForm.reference');
  const { describedBy } = useFormFieldControl();
  const { kindOf, titleOf } = useReferenceCopy();
  const { candidates, isLoading, isFailed, load } =
    useReferenceCandidates(source);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const isLocked = Boolean(lockReason);
  const isInert = isLocked || isReadOnly;
  const chosenKind = chosen && !isOpen ? pageTypeKind(chosen.type) : undefined;
  const items = (candidates ?? (chosen ? [chosen] : [])).filter(
    ({ id }) => !list?.hiddenIds.has(id),
  );
  const { group, entry, input, kind, trigger } = referenceComboboxVariants({
    isInert,
    hasChips: Boolean(list?.chips),
    tint,
  });

  const emptyMessage = () => {
    if (isFailed) return t('loadFailed');

    const type = {
      type: targetName,
      typeInSentence: typeInSentence(targetName),
    };

    return hasLength(query)
      ? t('noMatch', { ...type, search: query })
      : t('noCandidates', type);
  };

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
        if (isOpening) {
          load();
        } else {
          setQuery('');
        }
      }}
      inputValue={isOpen ? query : ((chosen && titleOf(chosen)) ?? '')}
      onInputValueChange={setQuery}
      readOnly={isInert}
    >
      <Combobox.InputGroup className={group()}>
        <span className={entry()}>
          {list?.chips}
          {chosenKind && (
            <PageKindGlyph kind={chosenKind} size={CONTENT_GLYPH_SIZE.ROW} />
          )}
          <Combobox.Input
            placeholder={placeholder}
            aria-describedby={describedBy}
            aria-disabled={isLocked || undefined}
            className={input()}
          />
        </span>
        {chosen && !isOpen && (
          <span className={kind()} aria-hidden={true}>
            {kindOf(chosen.type)}
          </span>
        )}
        <Combobox.Trigger aria-label={placeholder} className={trigger()}>
          <Icon name={ICONS.CHEVRON_DOWN} />
        </Combobox.Trigger>
      </Combobox.InputGroup>
      <ReferenceCandidatePopup
        isLoading={isLoading && !candidates}
        emptyMessage={emptyMessage()}
      />
    </Combobox.Root>
  );
};

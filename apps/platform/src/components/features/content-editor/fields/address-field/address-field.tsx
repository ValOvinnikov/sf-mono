'use client';

import { Field } from '@base-ui/react/field';
import { Button } from '@platform/components/shared/button';
import {
  FormField,
  type TFormFieldProps,
} from '@platform/components/shared/form-field';
import { textVariants } from '@platform/components/shared/text/text-variants';
import { TextInput } from '@platform/components/shared/text-input';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { lowerInitial } from '@platform/utils/lower-initial/lower-initial';
import { SIZE } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { toSlug } from '@shinefold/utils/slug';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { addressFieldVariants } from './address-field-variants';
import { tidyTypedAddress } from './tidy-typed-address';

type TAddressSource = {
  name: string;
  text: string;
};

export type TAddressFieldProps = {
  formField: Omit<TFormFieldProps, 'children' | 'actions'>;
  slug: string;
  onChange: (slug: string) => void;
  toFullAddress: (slug: string) => TMaybeUndefined<string>;
  source?: TAddressSource;
  isReadOnly: boolean;
};

export const AddressField = ({
  formField,
  slug,
  onChange,
  toFullAddress,
  source,
  isReadOnly,
}: TAddressFieldProps) => {
  const t = useTranslations('contentDocumentForm');
  const locale = useLocale();
  const [typed, setTyped] = useState<TMaybeUndefined<string>>(undefined);
  const { fullAddress } = addressFieldVariants();
  const fullAddressText = toFullAddress(slug);
  const isInert = isReadOnly || Boolean(formField.control?.isLocked);

  const changeAddress = (text: string) => {
    setTyped(tidyTypedAddress(text));
    onChange(toSlug(text));
  };

  const generateAction = source && !isInert && (
    <Button
      variant={BUTTON_VARIANT.GHOST}
      size={SIZE.XS}
      onClick={() => {
        setTyped(undefined);
        onChange(toSlug(source.text));
      }}
    >
      {t('generateFrom', {
        source: source.name,
        lowerSource: lowerInitial(source.name, locale),
      })}
    </Button>
  );

  return (
    <FormField {...formField} actions={generateAction}>
      <div onBlur={() => setTyped(undefined)}>
        <TextInput
          value={typed ?? slug}
          onChange={changeAddress}
          isReadOnly={isReadOnly}
        />
      </div>
      {fullAddressText && (
        <Field.Description
          className={textVariants({ variant: 'meta', class: fullAddress() })}
        >
          {fullAddressText}
        </Field.Description>
      )}
    </FormField>
  );
};

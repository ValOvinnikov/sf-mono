'use client';

import type { TFieldAppearance } from '@platform/constants/field-appearance';
import type { TMaybeUndefined } from '@shinefold/config';
import type { TLocaleBcp47Tag } from '@shinefold/config/constants';
import { createContext, useContext, useMemo, type ReactNode } from 'react';

type TFormFieldControlContext = {
  id?: string;
  describedBy?: string;
  appearance?: TFieldAppearance;
  isLocked?: boolean;
  lang?: TLocaleBcp47Tag;
};

const FormFieldControlContext =
  createContext<TMaybeUndefined<TFormFieldControlContext>>(undefined);

type TFormFieldControlProviderProps = TFormFieldControlContext & {
  children: ReactNode;
};

export const FormFieldControlProvider = ({
  id,
  describedBy,
  appearance,
  isLocked,
  lang,
  children,
}: TFormFieldControlProviderProps) => {
  const value = useMemo(
    () => ({ id, describedBy, appearance, isLocked, lang }),
    [id, describedBy, appearance, isLocked, lang],
  );

  return (
    <FormFieldControlContext.Provider value={value}>
      {children}
    </FormFieldControlContext.Provider>
  );
};

export const useFormFieldControl = (): TFormFieldControlContext => {
  const context = useContext(FormFieldControlContext);
  if (!context) {
    throw new Error(
      'useFormFieldControl must be used within a FormField or FormFieldControlProvider',
    );
  }
  return context;
};

import { Field } from '@base-ui/react/field';

import { fieldWarningVariants } from './field-warning-variants';

export const FieldWarning = ({ children }: { children: string }) => (
  <Field.Description className={fieldWarningVariants()}>
    {children}
  </Field.Description>
);

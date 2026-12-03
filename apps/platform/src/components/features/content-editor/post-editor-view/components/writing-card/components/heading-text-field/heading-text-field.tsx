'use client';

import { Field } from '@base-ui/react/field';
import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import {
  readText,
  toStoredText,
} from '@platform/components/features/content-editor/content-document-form/field-kinds/stored-text';
import { useContentField } from '@platform/components/features/content-editor/content-document-form/use-content-field';
import { useContentFieldCopy } from '@platform/components/features/content-editor/content-document-form/use-content-field-copy';
import { useRevealFocus } from '@platform/components/features/content-editor/content-document-form/use-reveal-focus';
import { FieldLabel } from '@platform/components/shared/field-label';
import { FormFieldControlProvider } from '@platform/components/shared/form-field';
import { TextInput } from '@platform/components/shared/text-input';
import { Textarea } from '@platform/components/shared/textarea';
import { POST_FIELD } from '@platform/constants/post-editor';

import { headingTextFieldVariants } from './heading-text-field-variants';

type THeadingTextFieldProps = {
  name: typeof POST_FIELD.HEADING | typeof POST_FIELD.SUPPORTING_TEXT;
  label: string;
  placeholder?: string;
  isTitle?: boolean;
};

export const HeadingTextField = ({
  name,
  label,
  placeholder,
  isTitle = false,
}: THeadingTextFieldProps) => {
  const path = [POST_FIELD.HEADING_BLOCK, name];
  const state = useContentField(path);
  const titleState = useContentField([POST_FIELD.TITLE]);
  const blockState = useContentField([POST_FIELD.HEADING_BLOCK]);
  const copy = useContentFieldCopy(state);
  const blockCopy = useContentFieldCopy(blockState);
  const revealId = useRevealFocus(path);
  const titleRevealId = useRevealFocus([POST_FIELD.TITLE]);
  const blockRevealId = useRevealFocus([POST_FIELD.HEADING_BLOCK]);
  const { readOnlyNoticeId } = useContentDocumentForm();
  const {
    root,
    label: labelSlot,
    control,
    problem: problemSlot,
  } = headingTextFieldVariants({ isTitle });

  if (!state) {
    return null;
  }

  const { value, setValue, isReadOnly, leave } = state;
  const problem = copy?.error ?? (isTitle ? blockCopy?.error : undefined);
  const changeText = (text: string) => {
    setValue(toStoredText(text));
    if (isTitle) titleState?.setValue(toStoredText(text));
  };

  return (
    <div id={revealId} onBlur={leave}>
      <div id={isTitle ? titleRevealId : undefined}>
        <div id={isTitle ? blockRevealId : undefined}>
          <Field.Root className={root()} invalid={Boolean(problem)}>
            <FieldLabel className={labelSlot()}>{label}</FieldLabel>
            <FormFieldControlProvider describedBy={readOnlyNoticeId}>
              {isTitle ? (
                <TextInput
                  value={readText(value)}
                  onChange={changeText}
                  isReadOnly={isReadOnly}
                  className={control()}
                />
              ) : (
                <Textarea
                  value={readText(value)}
                  onChange={changeText}
                  placeholder={placeholder}
                  rows={1}
                  isReadOnly={isReadOnly}
                  className={control()}
                />
              )}
            </FormFieldControlProvider>
            {problem && (
              <Field.Error match={true} className={problemSlot()}>
                {problem}
              </Field.Error>
            )}
          </Field.Root>
        </div>
      </div>
    </div>
  );
};

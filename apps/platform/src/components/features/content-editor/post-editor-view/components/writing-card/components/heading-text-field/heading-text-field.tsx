'use client';

import {
  useContentDocumentForm,
  useContentFieldAssist,
} from '@platform/components/features/content-editor/content-document-form';
import { withAssistBadge } from '@platform/components/features/content-editor/content-document-form/field-kinds/form-field-props';
import {
  readText,
  toStoredText,
} from '@platform/components/features/content-editor/content-document-form/field-kinds/stored-text';
import { useContentField } from '@platform/components/features/content-editor/content-document-form/use-content-field';
import { useContentFieldCopy } from '@platform/components/features/content-editor/content-document-form/use-content-field-copy';
import { useRevealFocus } from '@platform/components/features/content-editor/content-document-form/use-reveal-focus';
import { FormField } from '@platform/components/shared/form-field';
import { TextInput } from '@platform/components/shared/text-input';
import { Textarea } from '@platform/components/shared/textarea';
import { FIELD_TINT } from '@platform/constants/field-tint';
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
  const assist = useContentFieldAssist(path);
  const tint = assist?.control.tint;
  const control = headingTextFieldVariants({
    isTitle,
    isWriting: tint === FIELD_TINT.WRITING,
  });

  if (!state) {
    return null;
  }

  const { value, setValue, isReadOnly, leave } = state;
  const problem = copy?.error ?? (isTitle ? blockCopy?.error : undefined);
  const changeText = (text: string) => {
    setValue(toStoredText(text));
    if (isTitle) titleState?.setValue(toStoredText(text));
    assist?.onType();
  };

  return (
    <div id={revealId} onBlur={leave}>
      <div id={isTitle ? titleRevealId : undefined}>
        <div id={isTitle ? blockRevealId : undefined}>
          <FormField
            label={withAssistBadge(label, assist)}
            error={problem}
            actions={assist?.actions}
            footer={assist?.footer}
            control={{ describedBy: readOnlyNoticeId }}
          >
            {isTitle ? (
              <TextInput
                value={readText(value)}
                onChange={changeText}
                isReadOnly={isReadOnly}
                tint={tint}
                className={control}
              />
            ) : (
              <Textarea
                value={readText(value)}
                onChange={changeText}
                placeholder={placeholder}
                rows={1}
                isReadOnly={isReadOnly || assist?.control.isReadOnly}
                tint={tint}
                className={control}
              />
            )}
          </FormField>
        </div>
      </div>
    </div>
  );
};

'use client';

import {
  FormField,
  type TFormFieldProps,
} from '@platform/components/shared/form-field';
import { PortableTextEditor } from '@platform/components/shared/portable-text-editor';
import { CONTROL_MODE } from '@platform/constants/control-mode';
import { joinIds } from '@platform/utils/join-ids/join-ids';
import type { AnnotationRender, BlockObjectRender } from '@portabletext/editor';
import { SIZE } from '@shinefold/config';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import type { TRichTextShape } from '@shinefold/config/content-model';
import { useId, useMemo } from 'react';

import { RichTextEmbeddedBlock } from './components/embedded-block/rich-text-embedded-block';
import { RichTextInsertControl } from './components/insert-control/rich-text-insert-control';
import { RichTextLinkAnnotation } from './components/link-annotation/rich-text-link-annotation';
import { RichTextLinkControl } from './components/link-control/rich-text-link-control';
import { RichTextLinkDialogHost } from './components/link-dialog/rich-text-link-dialog-host';
import { RichTextLinksProvider } from './components/links-provider/rich-text-links-provider';
import { toEditorSchema } from './to-editor-schema';
import { toStoredRichText } from './to-stored-rich-text';

export type TRichTextFieldProps = {
  formField: Omit<TFormFieldProps, 'children' | 'actions'>;
  shape: TRichTextShape;
  value: readonly unknown[];
  onChange: (value: unknown[]) => void;
  isReadOnly: boolean;
};

const renderAnnotation: AnnotationRender = (props) => (
  <RichTextLinkAnnotation {...props} />
);

const renderBlockObject: BlockObjectRender = (props) => (
  <RichTextEmbeddedBlock {...props} />
);

export const RichTextField = ({
  formField,
  shape,
  value,
  onChange,
  isReadOnly,
}: TRichTextFieldProps) => {
  const hintId = useId();
  const schema = useMemo(() => toEditorSchema(shape), [shape]);
  const { label, hint, error, control } = formField;
  const { annotations } = shape;
  const hasLink = annotations.includes(PORTABLE_TEXT_BLOCK_TYPE.LINK_REF);
  const canLinkCookieSettings = annotations.includes(
    PORTABLE_TEXT_BLOCK_TYPE.COOKIE_PREFERENCES_LINK,
  );

  return (
    <RichTextLinksProvider initialValue={value}>
      <FormField
        {...formField}
        hint={hint && <span id={hintId}>{hint}</span>}
        control={{ ...control, hasOwnAccessibleName: true }}
      >
        <PortableTextEditor<unknown>
          initialValue={[...value]}
          onChange={(next) => onChange(toStoredRichText(next))}
          field={{
            label,
            isInvalid: Boolean(error),
            describedBy: joinIds(
              hint ? hintId : undefined,
              control?.describedBy,
            ),
          }}
          schema={schema}
          mode={isReadOnly ? CONTROL_MODE.READ_ONLY : CONTROL_MODE.EDITABLE}
          size={shape.isOneLine ? SIZE.SM : SIZE.MD}
          extensions={{
            linkControl: hasLink && <RichTextLinkControl />,
            toolbarEnd: <RichTextInsertControl />,
            renderAnnotation,
            renderBlockObject,
          }}
        />
      </FormField>
      {hasLink && (
        <RichTextLinkDialogHost canLinkCookieSettings={canLinkCookieSettings} />
      )}
    </RichTextLinksProvider>
  );
};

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
import type {
  TContentPath,
  TRichTextShape,
} from '@shinefold/config/content-model';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useId, useMemo } from 'react';

import { RichTextEmbeddedBlock } from './components/embedded-block/rich-text-embedded-block';
import { RichTextInsertControl } from './components/insert-control/rich-text-insert-control';
import {
  RichTextInsertsContext,
  slashMenuItemId,
} from './components/inserts-context/rich-text-inserts-context';
import { useRichTextInserts } from './components/inserts-context/use-rich-text-inserts';
import { RichTextLinkAnnotation } from './components/link-annotation/rich-text-link-annotation';
import { RichTextLinkCardHost } from './components/link-card/rich-text-link-card-host';
import { RichTextLinkControl } from './components/link-control/rich-text-link-control';
import { RichTextLinkDialogHost } from './components/link-dialog/rich-text-link-dialog-host';
import { RichTextLinksProvider } from './components/links-provider/rich-text-links-provider';
import { toEditorSchema } from './to-editor-schema';
import { toStoredRichText } from './to-stored-rich-text';

type TRichTextFormField = Omit<
  TFormFieldProps,
  'children' | 'actions' | 'control' | 'label'
> & {
  label: string;
  control?: NonNullable<TFormFieldProps['control']> & {
    hasAutoFocus?: boolean;
  };
};

export type TRichTextFieldProps = {
  formField: TRichTextFormField;
  shape: TRichTextShape;
  path: TContentPath;
  value: readonly unknown[];
  onChange: (value: unknown[]) => void;
  isReadOnly: boolean;
  isLocalized?: boolean;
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
  path,
  value,
  onChange,
  isReadOnly,
  isLocalized = false,
}: TRichTextFieldProps) => {
  const t = useTranslations('contentEditor.richText.insert');
  const hintId = useId();
  const inserts = useRichTextInserts({
    embeds: shape.embeds,
    fieldPath: path,
    isReadOnly,
    canOpenForms: !isLocalized,
  });
  const { slashMenu, slashMenuId } = inserts;
  const hasInserts = hasLength(inserts.inserts);
  const schema = useMemo(() => toEditorSchema(shape), [shape]);
  const { label, hint, error, control } = formField;
  const { hasAutoFocus, ...formFieldControl } = control ?? {};
  const { annotations } = shape;
  const hasLink = annotations.includes(PORTABLE_TEXT_BLOCK_TYPE.LINK_REF);
  const canLinkCookieSettings = annotations.includes(
    PORTABLE_TEXT_BLOCK_TYPE.COOKIE_PREFERENCES_LINK,
  );

  return (
    <RichTextLinksProvider initialValue={value}>
      <RichTextInsertsContext value={inserts}>
        <FormField
          {...formField}
          hint={hint && <span id={hintId}>{hint}</span>}
          control={{ ...formFieldControl, hasOwnAccessibleName: true }}
        >
          <PortableTextEditor<unknown>
            initialValue={[...value]}
            onChange={(next) => onChange(toStoredRichText(next))}
            field={{
              label,
              id: control?.id,
              insetFocusRingGround: control?.insetFocusRingGround,
              hasAutoFocus,
              lang: control?.lang,
              isInvalid: Boolean(error),
              describedBy: joinIds(
                hint ? hintId : undefined,
                control?.describedBy,
              ),
              placeholder: hasInserts ? t('placeholder') : undefined,
              listbox: hasInserts
                ? {
                    id: slashMenuId,
                    isOpen: Boolean(slashMenu),
                    activeDescendant:
                      slashMenu &&
                      slashMenuItemId(slashMenuId, slashMenu.highlighted),
                  }
                : undefined,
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
      </RichTextInsertsContext>
      {hasLink && (
        <>
          <RichTextLinkCardHost />
          <RichTextLinkDialogHost
            canLinkCookieSettings={canLinkCookieSettings}
          />
        </>
      )}
    </RichTextLinksProvider>
  );
};

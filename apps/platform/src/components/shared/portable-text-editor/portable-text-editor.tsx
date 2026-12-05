'use client';

import { CONTROL_MODE } from '@platform/constants/control-mode';
import { EMAIL_PORTABLE_TEXT_SCHEMA } from '@platform/utils/portable-text-schema/portable-text-schema';
import { useIsHydrated } from '@platform/utils/use-is-hydrated/use-is-hydrated';
import {
  EditorProvider,
  PortableTextEditable,
  type PortableTextBlock,
} from '@portabletext/editor';
import {
  BehaviorPlugin,
  EventListenerPlugin,
  NodePlugin,
} from '@portabletext/editor/plugins';
import { OneLinePlugin } from '@portabletext/plugin-one-line';
import { SIZE } from '@shinefold/config';
import type { TEmailTemplateBlock } from '@shinefold/db/schema/email-templates';
import { hasArrayGotItems, hasLength } from '@shinefold/utils/primitives';
import { useMemo } from 'react';

import { PortableTextEditorTokenDecorations } from './components/token-decorations/portable-text-editor-token-decorations';
import { hasStyleMenu } from './components/toolbar/get-schema-formats';
import { PortableTextEditorToolbar } from './components/toolbar/portable-text-editor-toolbar';
import { editorFocusRingClasses } from './editor-focus-ring-classes';
import type { TPortableTextEditorProps } from './portable-text-editor-types';
import { portableTextEditorVariants } from './portable-text-editor-variants';
import { toEditorNodes } from './to-editor-nodes';
import { toNonEditableFieldProps } from './to-non-editable-field-props';
import { useEditorBehaviors } from './use-editor-behaviors';

export const PortableTextEditor = <TBlock = TEmailTemplateBlock,>({
  initialValue,
  onChange,
  field,
  schema = EMAIL_PORTABLE_TEXT_SCHEMA,
  mode = CONTROL_MODE.EDITABLE,
  size = SIZE.MD,
  extensions = {},
}: TPortableTextEditorProps<TBlock>) => {
  const {
    label,
    id,
    isInvalid = false,
    describedBy,
    lang,
    listbox,
    tokens,
    placeholder,
    insetFocusRingGround,
  } = field;
  const { isOneLine = false, ...schemaDefinition } = schema;
  const {
    linkControl,
    toolbarEnd,
    renderAnnotation,
    renderBlockObject,
    behaviors,
  } = extensions;
  const isEditable = mode === CONTROL_MODE.EDITABLE;
  const isLongForm = hasStyleMenu(schema);
  const appliedSize = isEditable ? size : SIZE.MD;
  const hasSplitRing = isLongForm && isEditable && appliedSize === SIZE.MD;
  const {
    root,
    editable,
    placeholder: placeholderSlot,
    token,
  } = portableTextEditorVariants({
    mode,
    size: appliedSize,
    isOneLine,
    isLongForm,
    hasSplitRing,
  });
  const nodes = useMemo(
    () => toEditorNodes(schema, { renderAnnotation, renderBlockObject }),
    [schema, renderAnnotation, renderBlockObject],
  );

  const allBehaviors = useEditorBehaviors(schema, behaviors);
  const isHydrated = useIsHydrated();

  return (
    <div
      className={root({
        class: editorFocusRingClasses(insetFocusRingGround, hasSplitRing),
      })}
    >
      {!isHydrated ? (
        <div className={editable()} />
      ) : (
        <EditorProvider
          initialConfig={{
            schemaDefinition,
            initialValue: hasLength(initialValue)
              ? (initialValue as PortableTextBlock[])
              : undefined,
            readOnly: !isEditable,
          }}
        >
          {isOneLine && <OneLinePlugin />}
          {hasArrayGotItems(allBehaviors) && (
            <BehaviorPlugin behaviors={allBehaviors} />
          )}
          <NodePlugin nodes={nodes} />
          <EventListenerPlugin
            on={(event) => {
              if (event.type === 'mutation') {
                onChange((event.value ?? []) as TBlock[]);
              }
            }}
          />
          {hasArrayGotItems(tokens) && (
            <PortableTextEditorTokenDecorations
              tokens={tokens}
              className={token()}
            />
          )}
          {isEditable && (
            <PortableTextEditorToolbar
              schema={schemaDefinition}
              size={appliedSize}
              hasSplitRing={hasSplitRing}
              linkControl={linkControl}
              endControls={toolbarEnd}
            />
          )}
          <PortableTextEditable
            id={id}
            aria-label={label}
            aria-describedby={describedBy}
            lang={lang}
            aria-haspopup={listbox && 'listbox'}
            aria-expanded={listbox?.isOpen}
            aria-controls={listbox?.isOpen ? listbox.id : undefined}
            aria-activedescendant={listbox?.activeDescendant}
            aria-invalid={isInvalid || undefined}
            aria-multiline={!isOneLine}
            data-invalid={isInvalid || undefined}
            renderPlaceholder={
              placeholder
                ? () => <span className={placeholderSlot()}>{placeholder}</span>
                : undefined
            }
            {...toNonEditableFieldProps(mode)}
            className={editable()}
          />
        </EditorProvider>
      )}
    </div>
  );
};

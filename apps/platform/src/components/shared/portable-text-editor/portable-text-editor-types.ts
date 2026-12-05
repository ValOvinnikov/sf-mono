import type { TControlMode } from '@platform/constants/control-mode';
import type { TFocusRingGround } from '@platform/constants/focus-ring';
import type {
  AnnotationRender,
  BlockObjectRender,
  SchemaDefinition,
} from '@portabletext/editor';
import type { Behavior } from '@portabletext/editor/behaviors';
import type { TLocaleBcp47Tag } from '@shinefold/config/constants';
import type { TEmailTemplateBlock } from '@shinefold/db/schema/email-templates';
import type { ReactNode } from 'react';

import type { TPortableTextEditorSize } from './portable-text-editor-variants';

type TPortableTextEditorListbox = {
  id: string;
  isOpen: boolean;
  activeDescendant?: string;
};

type TPortableTextEditorField = {
  label: string;
  id?: string;
  isInvalid?: boolean;
  describedBy?: string;
  lang?: TLocaleBcp47Tag;
  listbox?: TPortableTextEditorListbox;
  tokens?: readonly string[];
  placeholder?: string;
  insetFocusRingGround?: TFocusRingGround;
  hasAutoFocus?: boolean;
};

export type TPortableTextEditorSchema = SchemaDefinition & {
  isOneLine?: boolean;
};

type TPortableTextEditorExtensions = {
  linkControl?: ReactNode;
  toolbarEnd?: ReactNode;
  renderAnnotation?: AnnotationRender;
  renderBlockObject?: BlockObjectRender;
  behaviors?: Behavior[];
};

export type TPortableTextEditorProps<TBlock = TEmailTemplateBlock> = {
  initialValue: TBlock[];
  onChange: (value: TBlock[]) => void;
  field: TPortableTextEditorField;
  schema?: TPortableTextEditorSchema;
  mode?: TControlMode;
  size?: TPortableTextEditorSize;
  extensions?: TPortableTextEditorExtensions;
};

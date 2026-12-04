import type { Behavior } from '@portabletext/editor/behaviors';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useMemo } from 'react';

import { hasStyleMenu } from './components/toolbar/get-schema-formats';
import { FORMAT_SHORTCUT_BEHAVIORS } from './format-shortcut-behaviors';
import { ONE_LINE_PASTE_BEHAVIORS } from './one-line-paste-behaviors';
import type { TPortableTextEditorSchema } from './portable-text-editor-types';

export const useEditorBehaviors = (
  schema: TPortableTextEditorSchema,
  behaviors: TMaybeUndefined<Behavior[]>,
): Behavior[] =>
  useMemo(
    () => [
      ...(schema.isOneLine ? ONE_LINE_PASTE_BEHAVIORS : []),
      ...(hasStyleMenu(schema) ? FORMAT_SHORTCUT_BEHAVIORS : []),
      ...(behaviors ?? []),
    ],
    [schema, behaviors],
  );

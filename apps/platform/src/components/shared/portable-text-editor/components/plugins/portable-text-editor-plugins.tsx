'use client';

import { PortableTextEditorAutoFocus } from '@platform/components/shared/portable-text-editor/components/auto-focus/portable-text-editor-auto-focus';
import type { PortableTextBlock } from '@portabletext/editor';
import type { Behavior } from '@portabletext/editor/behaviors';
import {
  BehaviorPlugin,
  EventListenerPlugin,
  NodePlugin,
} from '@portabletext/editor/plugins';
import { OneLinePlugin } from '@portabletext/plugin-one-line';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import type { ComponentProps } from 'react';

type TPortableTextEditorPluginsProps = {
  isOneLine: boolean;
  hasAutoFocus: boolean;
  behaviors: Behavior[];
  nodes: ComponentProps<typeof NodePlugin>['nodes'];
  onMutation: (value: TMaybeUndefined<PortableTextBlock[]>) => void;
};

export const PortableTextEditorPlugins = ({
  isOneLine,
  hasAutoFocus,
  behaviors,
  nodes,
  onMutation,
}: TPortableTextEditorPluginsProps) => (
  <>
    {isOneLine && <OneLinePlugin />}
    {hasAutoFocus && <PortableTextEditorAutoFocus />}
    {hasArrayGotItems(behaviors) && <BehaviorPlugin behaviors={behaviors} />}
    <NodePlugin nodes={nodes} />
    <EventListenerPlugin
      on={(event) => {
        if (event.type === 'mutation') onMutation(event.value);
      }}
    />
  </>
);

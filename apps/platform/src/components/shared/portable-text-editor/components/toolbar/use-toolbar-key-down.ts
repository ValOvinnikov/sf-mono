import { KEY } from '@platform/constants/keyboard';
import { focusToolbarEdge } from '@platform/utils/focus-toolbar-edge/focus-toolbar-edge';
import type { KeyboardEvent } from 'react';

import { useToolbarCommands } from './use-toolbar-commands';

export const useToolbarKeyDown = () => {
  const { focusEditor } = useToolbarCommands();

  return (event: KeyboardEvent<HTMLElement>) => {
    if (!(event.target instanceof Node)) return;
    // Menu popups are portalled, so their key events bubble here through React but sit outside the toolbar's DOM.
    if (!event.currentTarget.contains(event.target)) return;

    if (event.key === KEY.ESCAPE) {
      event.preventDefault();
      focusEditor();
      return;
    }

    focusToolbarEdge(event);
  };
};

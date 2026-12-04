import { useId, useState } from 'react';

import { useToolbarCommands } from './use-toolbar-commands';

export const useWebLinkControl = (isLinkActive: boolean) => {
  const { focusEditor, addLink, removeLink } = useToolbarCommands();
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);

  const close = () => {
    setIsOpen(false);
    focusEditor();
  };

  return {
    id,
    isOpen,
    toggle: () => setIsOpen((open) => !open),
    apply: (href: string) => {
      if (isLinkActive) {
        removeLink();
      }
      addLink(href);
      close();
    },
    remove: () => {
      removeLink();
      close();
    },
    close,
  };
};

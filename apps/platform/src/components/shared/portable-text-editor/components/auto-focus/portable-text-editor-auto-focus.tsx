'use client';

import { useEditor } from '@portabletext/editor';
import { useEffect } from 'react';

// The editor ignores focus until it is ready and editable.
export const PortableTextEditorAutoFocus = () => {
  const editor = useEditor();

  useEffect(() => {
    const focus = () => editor.send({ type: 'focus' });
    const subscriptions = [
      editor.on('ready', focus),
      editor.on('editable', focus),
    ];
    focus();

    return () => {
      subscriptions.forEach((subscription) => subscription.unsubscribe());
    };
  }, [editor]);

  return null;
};

import { WEB_ADDRESS_LINK_ANNOTATION } from '@platform/components/shared/portable-text-editor/to-editor-nodes';
import { useEditor } from '@portabletext/editor';

export const useToolbarCommands = () => {
  const editor = useEditor();

  const focusEditor = () => editor.send({ type: 'focus' });

  const toggleDecorator = (decorator: string) => {
    editor.send({ type: 'decorator.toggle', decorator });
    focusEditor();
  };

  const toggleStyle = (style: string) => {
    editor.send({ type: 'style.toggle', style });
    focusEditor();
  };

  const setStyle = (style: string) => {
    editor.send({ type: 'style.add', style });
    focusEditor();
  };

  const toggleListItem = (listItem: string) => {
    editor.send({ type: 'list item.toggle', listItem });
    focusEditor();
  };

  const addLink = (href: string) =>
    editor.send({
      type: 'annotation.add',
      annotation: { name: WEB_ADDRESS_LINK_ANNOTATION, value: { href } },
    });

  const removeLink = () =>
    editor.send({
      type: 'annotation.remove',
      annotation: { name: WEB_ADDRESS_LINK_ANNOTATION },
    });

  return {
    focusEditor,
    toggleDecorator,
    toggleStyle,
    setStyle,
    toggleListItem,
    addLink,
    removeLink,
  };
};

import { useEditor, useEditorSelector } from '@portabletext/editor';
import * as selectors from '@portabletext/editor/selectors';
import { isShallowEqual } from 'remeda';

export const useActiveDecorators = (decorators: readonly string[]) => {
  const editor = useEditor();

  return useEditorSelector(
    editor,
    (snapshot) =>
      decorators.filter((decorator) =>
        selectors.isActiveDecorator(decorator)(snapshot),
      ),
    isShallowEqual,
  );
};

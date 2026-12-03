import {
  useEditor,
  useEditorSelector,
  type EditorSelector,
} from '@portabletext/editor';
import { isShallowEqual } from 'remeda';

export const useActiveFormats = (
  names: readonly string[],
  isActive: (name: string) => EditorSelector<boolean>,
) => {
  const editor = useEditor();

  return useEditorSelector(
    editor,
    (snapshot) => names.filter((name) => isActive(name)(snapshot)),
    isShallowEqual,
  );
};

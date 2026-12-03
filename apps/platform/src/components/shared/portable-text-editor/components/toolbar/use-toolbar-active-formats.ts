import { WEB_ADDRESS_LINK_ANNOTATION } from '@platform/components/shared/portable-text-editor/to-editor-nodes';
import {
  useEditor,
  useEditorSelector,
  type EditorSelector,
} from '@portabletext/editor';
import * as selectors from '@portabletext/editor/selectors';
import type { TMaybeUndefined } from '@shinefold/config';
import { RICH_TEXT_STYLE } from '@shinefold/config/constants';
import { isNull, isString } from '@shinefold/utils/primitives';

const selectActiveLinkHref: EditorSelector<string> = (snapshot) => {
  const link = selectors
    .getActiveAnnotations(snapshot)
    .find((annotation) => annotation._type === WEB_ADDRESS_LINK_ANNOTATION);
  return isString(link?.href) ? link.href : '';
};

const selectActiveStyle: EditorSelector<TMaybeUndefined<string>> = (
  snapshot,
) =>
  isNull(snapshot.context.selection)
    ? RICH_TEXT_STYLE.NORMAL
    : selectors.getActiveStyle(snapshot);

export const useToolbarActiveFormats = () => {
  const editor = useEditor();

  return {
    isHeadingActive: useEditorSelector(
      editor,
      selectors.isActiveStyle(RICH_TEXT_STYLE.H2),
    ),
    activeStyle: useEditorSelector(editor, selectActiveStyle),
    isLinkActive: useEditorSelector(
      editor,
      selectors.isActiveAnnotation(WEB_ADDRESS_LINK_ANNOTATION),
    ),
    activeLinkHref: useEditorSelector(editor, selectActiveLinkHref),
  };
};

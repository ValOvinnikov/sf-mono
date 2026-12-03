import {
  useEditor,
  useEditorSelector,
  type TextBlockRenderProps,
} from '@portabletext/editor';
import { RICH_TEXT_LIST, RICH_TEXT_STYLE } from '@shinefold/config/constants';
import { isOneOf, isUndefined } from '@shinefold/utils/primitives';

import { getListItemRun, isSameListItemRun } from './list-item-run';

const STYLE_ELEMENTS = [
  RICH_TEXT_STYLE.H2,
  RICH_TEXT_STYLE.H3,
  RICH_TEXT_STYLE.H4,
  RICH_TEXT_STYLE.BLOCKQUOTE,
] as const;

export const PortableTextEditorTextBlock = ({
  attributes,
  children,
  node,
}: TextBlockRenderProps) => {
  const editor = useEditor();
  const run = useEditorSelector(
    editor,
    ({ context, blockIndexMap }) =>
      getListItemRun(context.value, blockIndexMap.get(node._key)),
    isSameListItemRun,
  );

  const StyleElement = isOneOf(STYLE_ELEMENTS, node.style) ? node.style : 'p';
  const styled = <StyleElement>{children}</StyleElement>;

  if (isUndefined(node.listItem)) {
    return <div {...attributes}>{styled}</div>;
  }

  const { position = 1, setSize = 1 } = run ?? {};
  const listItem = (
    <li aria-posinset={position} aria-setsize={setSize}>
      {styled}
    </li>
  );

  return (
    <div {...attributes}>
      {node.listItem === RICH_TEXT_LIST.NUMBER ? (
        <ol start={position}>{listItem}</ol>
      ) : (
        <ul>{listItem}</ul>
      )}
    </div>
  );
};

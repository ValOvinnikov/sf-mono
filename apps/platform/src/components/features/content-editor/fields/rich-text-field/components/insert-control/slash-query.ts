import type { EditorSnapshot } from '@portabletext/editor';
import * as selectors from '@portabletext/editor/selectors';
import { getTextBlockText } from '@portabletext/editor/utils';
import { RICH_TEXT_STYLE } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';

export const SLASH = '/';

export const readSlashQuery = (
  snapshot: EditorSnapshot,
  blockKey: string,
): TMaybeUndefined<string> => {
  const focus = selectors.getFocusTextBlock(snapshot);

  if (focus?.node._key !== blockKey) return undefined;

  const text = getTextBlockText(focus.node);

  return text.startsWith(SLASH) ? text.slice(SLASH.length) : undefined;
};

export const readSlashableBlockKey = (
  snapshot: EditorSnapshot,
): TMaybeUndefined<string> => {
  const focus = selectors.getFocusTextBlock(snapshot);

  if (!focus || !selectors.isSelectionCollapsed(snapshot)) return undefined;

  const { node } = focus;
  const isEmptyParagraph =
    !hasLength(getTextBlockText(node)) &&
    (node.style ?? RICH_TEXT_STYLE.NORMAL) === RICH_TEXT_STYLE.NORMAL &&
    !node.listItem;

  return isEmptyParagraph ? node._key : undefined;
};

import {
  PREVIEW_FRAME_FOCUS_MODE,
  type TPreviewFrameFocusMessage,
} from '@shinefold/config';
import { hasLength, noop } from '@shinefold/utils/primitives';
import { PREVIEW_MODULE_ID_ATTRIBUTE } from '@web/constants/draft-preview';
import { entries } from 'remeda';

// Inset by its own width so a full-bleed band keeps its outline on screen.
const OUTLINE_WIDTH = '3px';
const OUTLINE_OFFSET = `-${OUTLINE_WIDTH}`;
// Faint enough to read as background, strong enough to keep the page's shape legible.
const DIMMED_OPACITY = '0.35';

type TInlineStyle = Record<string, string>;

const isHtmlElement = (element: Element): element is HTMLElement =>
  element instanceof HTMLElement;

const isModuleFrame = (element: Element): boolean =>
  element.hasAttribute(PREVIEW_MODULE_ID_ATTRIBUTE);

const findModuleFrames = (
  root: HTMLElement,
  moduleIds: readonly string[],
): HTMLElement[] =>
  [
    ...root.querySelectorAll<HTMLElement>(`[${PREVIEW_MODULE_ID_ATTRIBUTE}]`),
  ].filter((frame) =>
    moduleIds.includes(frame.getAttribute(PREVIEW_MODULE_ID_ATTRIBUTE) ?? ''),
  );

const toBoxes = (frames: readonly Element[]): HTMLElement[] =>
  frames.flatMap((frame) => [...frame.children]).filter(isHtmlElement);

const collectOutside = (
  parent: Element,
  kept: readonly Element[],
): HTMLElement[] =>
  [...parent.children].flatMap((child) => {
    if (kept.includes(child)) return [];
    const holdsKept = kept.some((frame) => child.contains(frame));
    if (holdsKept || isModuleFrame(child)) return collectOutside(child, kept);
    return isHtmlElement(child) ? [child] : [];
  });

const styleEach = (
  elements: readonly HTMLElement[],
  inlineStyle: TInlineStyle,
): (() => void) => {
  const properties = entries(inlineStyle);
  for (const { style } of elements) {
    for (const [property, value] of properties) {
      style.setProperty(property, value);
    }
  }
  return () => {
    for (const { style } of elements) {
      for (const [property] of properties) {
        style.removeProperty(property);
      }
    }
  };
};

const scrollIntoViewIfHidden = (element: HTMLElement): void => {
  const { top, bottom } = element.getBoundingClientRect();
  if (bottom < 0 || top > window.innerHeight) {
    element.scrollIntoView({ block: 'start' });
  }
};

const outline = (boxes: readonly HTMLElement[], color: string) => {
  const [first] = boxes;
  if (first) scrollIntoViewIfHidden(first);

  return styleEach(boxes, {
    'outline-style': 'solid',
    'outline-width': OUTLINE_WIDTH,
    'outline-offset': OUTLINE_OFFSET,
    'outline-color': color,
  });
};

/** Returns the function that takes the focus back off the page. */
export const applyPreviewFrameFocus = (
  root: HTMLElement,
  { moduleIds, mode, outlineColor }: TPreviewFrameFocusMessage,
): (() => void) => {
  const frames = findModuleFrames(root, moduleIds);
  if (!hasLength(frames)) return noop;

  return mode === PREVIEW_FRAME_FOCUS_MODE.OUTLINE
    ? outline(toBoxes(frames), outlineColor)
    : styleEach(collectOutside(root, frames), { opacity: DIMMED_OPACITY });
};

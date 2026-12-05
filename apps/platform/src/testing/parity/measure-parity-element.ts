import { PARITY_PRESENCE } from '@platform/constants/parity';
import { PARITY_STYLE_PROPERTIES } from '@platform/constants/parity-properties';
import type { TMaybeNull } from '@shinefold/config';
import { fromKeys } from 'remeda';

import type { TParityMeasure, TParityValue } from './parity-types';
import { roundParityLength as round } from './round-parity-length';

const PX_SUFFIX = 'px';
const PERCENT_SUFFIX = '%';
const COLOUR_SUFFIX = 'color';
const RADIUS_SUFFIX = 'radius';
const BORDER_PREFIX = 'border-';
const WIDTH_SUFFIX = 'width';
const NO_LENGTH = '0px';
const WHOLE_PERCENT = 100;

// Canvas resolves every colour syntax (hex, rgb, oklch, color-mix) to the same sRGB bytes, so a board's hex and a token's oklch compare equal.
const toRgba = (colour: string) => {
  const context = new OffscreenCanvas(1, 1).getContext('2d', {
    willReadFrequently: true,
  });
  if (!context) {
    return colour;
  }
  context.fillStyle = colour;
  context.fillRect(0, 0, 1, 1);
  const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
};

// A pill drawn as 999px on the board and as an infinite radius in Tailwind renders the same, so both clamp to half the short side.
const toRadius = (raw: string, shortSide: number) => {
  const length = raw.endsWith(PERCENT_SUFFIX)
    ? (parseFloat(raw) * shortSide) / WHOLE_PERCENT
    : parseFloat(raw);
  return round(Math.min(length, shortSide / 2));
};

// A side with no border draws no colour, so its colour cannot differ from the board's.
const hasNoBorder = (property: string, style: CSSStyleDeclaration) =>
  property.startsWith(BORDER_PREFIX) &&
  property.endsWith(COLOUR_SUFFIX) &&
  style.getPropertyValue(property.replace(COLOUR_SUFFIX, WIDTH_SUFFIX)) ===
    NO_LENGTH;

const toValue = (
  property: string,
  style: CSSStyleDeclaration,
  shortSide: number,
): TParityValue => {
  const raw = style.getPropertyValue(property);
  if (hasNoBorder(property, style)) {
    return PARITY_PRESENCE.ABSENT;
  }
  if (property.endsWith(COLOUR_SUFFIX)) {
    return toRgba(raw);
  }
  if (property.endsWith(RADIUS_SUFFIX)) {
    return toRadius(raw, shortSide);
  }
  return raw.endsWith(PX_SUFFIX) ? round(parseFloat(raw)) : raw;
};

export const measureParityElement = (
  element: TMaybeNull<Element>,
  root: Element,
): TMaybeNull<TParityMeasure> => {
  const view = element?.ownerDocument.defaultView;
  if (!element || !view) {
    return null;
  }
  const box = element.getBoundingClientRect();
  const origin = root.getBoundingClientRect();
  const style = view.getComputedStyle(element);
  const shortSide = Math.min(box.width, box.height);
  const styles = fromKeys(PARITY_STYLE_PROPERTIES, (property) =>
    toValue(property, style, shortSide),
  );
  return {
    left: round(box.left - origin.left),
    top: round(box.top - origin.top),
    width: round(box.width),
    height: round(box.height),
    ...styles,
  };
};

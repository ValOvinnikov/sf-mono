export const PARITY_GEOMETRY_PROPERTIES = [
  'left',
  'top',
  'width',
  'height',
] as const;

export const PARITY_WIDTH_PROPERTIES = ['left', 'width'] as const;

export const PARITY_POSITION_PROPERTIES = ['left', 'top'] as const;

export const PARITY_INLINE_PADDING_PROPERTIES = [
  'padding-left',
  'padding-right',
] as const;

export const PARITY_RADIUS_PROPERTIES = [
  'border-top-left-radius',
  'border-top-right-radius',
  'border-bottom-right-radius',
  'border-bottom-left-radius',
] as const;

export const PARITY_STYLE_PROPERTIES = [
  'font-size',
  'font-weight',
  'line-height',
  'color',
  'background-color',
  'border-top-width',
  'border-right-width',
  'border-bottom-width',
  'border-left-width',
  'border-top-color',
  'border-right-color',
  'border-bottom-color',
  'border-left-color',
  ...PARITY_RADIUS_PROPERTIES,
  'padding-top',
  'padding-bottom',
  ...PARITY_INLINE_PADDING_PROPERTIES,
] as const;

export const HIGHLIGHTED_LINES_SEPARATOR = ',';

export const HIGHLIGHTED_LINES_JOINER = ', ';

export const HIGHLIGHTED_LINE_RANGE_DASH = '–';

// Bounds a typed range such as "1–99999999" so it cannot allocate millions of entries.
export const MAX_HIGHLIGHTED_LINE = 10_000;

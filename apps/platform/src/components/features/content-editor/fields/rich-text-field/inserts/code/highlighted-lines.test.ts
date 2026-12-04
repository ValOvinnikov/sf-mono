import {
  MOCK_HIGHLIGHTED_LINES,
  MOCK_HIGHLIGHTED_LINES_ENTRY,
} from '@platform/testing/portable-text-editor/highlighted-lines-fixtures';

import {
  formatHighlightedLines,
  parseHighlightedLines,
} from './highlighted-lines';

describe(parseHighlightedLines.name, () => {
  it.each([
    [
      'single lines and an en-dash range',
      MOCK_HIGHLIGHTED_LINES_ENTRY,
      MOCK_HIGHLIGHTED_LINES,
    ],
    ['a hyphen range without spaces', '3,5-7', MOCK_HIGHLIGHTED_LINES],
    ['repeated and unordered lines', '7, 5–6, 3, 6', MOCK_HIGHLIGHTED_LINES],
    ['an empty entry', '', []],
    ['stray commas', ', 3,,', [3]],
  ])('reads %s', (_, text, lines) => {
    expect(parseHighlightedLines(text)).toEqual(lines);
  });

  it.each([
    ['words', 'three'],
    ['a range that runs backwards', '7–5'],
    ['line zero', '0'],
    ['a negative line', '-2'],
    ['a decimal', '2.5'],
    ['a range past the last line it reads', '1–100000'],
  ])('cannot read %s', (_, text) => {
    expect(parseHighlightedLines(text)).toBeNull();
  });
});

describe(formatHighlightedLines.name, () => {
  it.each([
    [
      'runs of lines as ranges',
      MOCK_HIGHLIGHTED_LINES,
      MOCK_HIGHLIGHTED_LINES_ENTRY,
    ],
    [
      'unordered and repeated lines in order',
      [7, 3, 6, 5, 3],
      MOCK_HIGHLIGHTED_LINES_ENTRY,
    ],
    ['no lines as nothing', [], ''],
  ])('writes %s', (_, lines, text) => {
    expect(formatHighlightedLines(lines)).toBe(text);
  });
});

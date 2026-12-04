import {
  formatHighlightedLines,
  parseHighlightedLines,
} from './highlighted-lines';

const MOCK_LINES = [3, 5, 6, 7];
const MOCK_ENTRY = '3, 5–7';

describe(parseHighlightedLines.name, () => {
  it.each([
    ['single lines and an en-dash range', MOCK_ENTRY, MOCK_LINES],
    ['a hyphen range without spaces', '3,5-7', MOCK_LINES],
    ['repeated and unordered lines', '7, 5–6, 3, 6', MOCK_LINES],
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
    ['runs of lines as ranges', MOCK_LINES, MOCK_ENTRY],
    ['unordered and repeated lines in order', [7, 3, 6, 5, 3], MOCK_ENTRY],
    ['no lines as nothing', [], ''],
  ])('writes %s', (_, lines, text) => {
    expect(formatHighlightedLines(lines)).toBe(text);
  });
});

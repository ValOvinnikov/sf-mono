import {
  HIGHLIGHTED_LINE_RANGE_DASH,
  HIGHLIGHTED_LINES_JOINER,
  HIGHLIGHTED_LINES_SEPARATOR,
  MAX_HIGHLIGHTED_LINE,
} from '@platform/constants/highlighted-lines';
import type { TMaybeNull } from '@shinefold/config/types';
import {
  hasArrayGotMultipleItems,
  hasLength,
  isNull,
} from '@shinefold/utils/primitives';
import * as R from 'remeda';

const LINE_OR_RANGE = new RegExp(
  String.raw`^(\d+)(?:\s*[-${HIGHLIGHTED_LINE_RANGE_DASH}]\s*(\d+))?$`,
);

const toRun = (part: string): TMaybeNull<number[]> => {
  const match = LINE_OR_RANGE.exec(part);
  if (!match) return null;

  const [, first = '', last = first] = match;
  const start = Number(first);
  const end = Number(last);

  return start >= 1 && start <= end && end <= MAX_HIGHLIGHTED_LINE
    ? R.range(start, end + 1)
    : null;
};

export const parseHighlightedLines = (text: string): TMaybeNull<number[]> => {
  const runs = text
    .split(HIGHLIGHTED_LINES_SEPARATOR)
    .map((part) => part.trim())
    .filter((part) => hasLength(part))
    .map(toRun);

  if (runs.some(isNull)) return null;

  return R.pipe(
    runs.flatMap((run) => run ?? []),
    R.unique(),
    R.sortBy(R.identity()),
  );
};

const toRuns = (lines: readonly number[]): number[][] =>
  R.sortBy(R.unique(lines), R.identity()).reduce<number[][]>((runs, line) => {
    const current = runs.at(-1);

    if (current?.at(-1) === line - 1) current.push(line);
    else runs.push([line]);

    return runs;
  }, []);

export const formatHighlightedLines = (lines: readonly number[]): string =>
  toRuns(lines)
    .map((run) =>
      hasArrayGotMultipleItems(run)
        ? `${run[0]}${HIGHLIGHTED_LINE_RANGE_DASH}${run.at(-1)}`
        : String(run[0]),
    )
    .join(HIGHLIGHTED_LINES_JOINER);

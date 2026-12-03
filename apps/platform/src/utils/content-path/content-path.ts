import type { TContentPath } from '@shinefold/config/content-model';
import { isString } from '@shinefold/utils/primitives';
import { isNumber } from 'remeda';

type TContentPathSegment = TContentPath[number];

type TMemberSegment = Extract<TContentPathSegment, { _key: string }>;

export const isMemberSegment = (
  segment: TContentPathSegment,
): segment is TMemberSegment => !isString(segment) && !isNumber(segment);

const toSegmentKey = (segment: TContentPathSegment): string =>
  isMemberSegment(segment) ? `[${segment._key}]` : String(segment);

export const toContentPathKey = (path: TContentPath): string =>
  path.map(toSegmentKey).join('.');

export const startsWithContentPath = (
  path: TContentPath,
  prefix: TContentPath,
): boolean =>
  prefix.length <= path.length &&
  prefix.every(
    (segment, index) =>
      toSegmentKey(segment) === toSegmentKey(path[index] ?? ''),
  );

export const countMemberSegments = (path: TContentPath): number =>
  path.filter(isMemberSegment).length;

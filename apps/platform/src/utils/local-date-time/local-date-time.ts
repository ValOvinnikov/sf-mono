import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength, isString } from '@shinefold/utils/primitives';

export type TLocalDateTime = { date: string; time: string };

export const EMPTY_LOCAL_DATE_TIME: TLocalDateTime = { date: '', time: '' };

const START_OF_DAY = '00:00';

const twoDigits = (part: number) => String(part).padStart(2, '0');

const toMoment = (text: string): TMaybeUndefined<Date> => {
  const moment = new Date(text);

  return Number.isNaN(moment.getTime()) ? undefined : moment;
};

export const storedMoment = (value: unknown): TMaybeUndefined<Date> =>
  isString(value) ? toMoment(value) : undefined;

export const toLocalDateTime = (value: unknown): TLocalDateTime => {
  const moment = storedMoment(value);

  if (!moment) {
    return EMPTY_LOCAL_DATE_TIME;
  }

  return {
    date: `${moment.getFullYear()}-${twoDigits(moment.getMonth() + 1)}-${twoDigits(moment.getDate())}`,
    time: `${twoDigits(moment.getHours())}:${twoDigits(moment.getMinutes())}`,
  };
};

export const toStoredDateTime = ({
  date,
  time,
}: TLocalDateTime): TMaybeUndefined<string> =>
  hasLength(date)
    ? toMoment(
        `${date}T${hasLength(time) ? time : START_OF_DAY}`,
      )?.toISOString()
    : undefined;

import { isUndefined } from '@shinefold/utils/primitives';

import { TYPESCRIPT_TYPE } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';

export type TGeneratedTypes = {
  references: Set<string>;
  localized: Map<string, string>;
};

export type TPropertySource = {
  name: string;
  type: string;
  isOptional: boolean;
};

export const quote = (value: string): string => `'${value}'`;

export const union = (members: readonly string[]): string =>
  members.join(' | ');

export const keyed = (type: string): string => `({ _key: string } & ${type})`;

export const typeProperty = (name: string): TPropertySource => ({
  name: '_type',
  type: quote(name),
  isOptional: false,
});

export const KEY_PROPERTY: TPropertySource = {
  name: '_key',
  type: TYPESCRIPT_TYPE.STRING,
  isOptional: false,
};

export const objectSource = (properties: readonly TPropertySource[]): string =>
  `{ ${properties
    .map(
      ({ name, type, isOptional }) =>
        `${name}${isOptional ? '?' : ''}: ${type};`,
    )
    .join(' ')} }`;

export const requireMemberName = (name: TMaybeUndefined<string>): string => {
  if (isUndefined(name)) {
    throw new Error('An inline object in an array needs a name');
  }

  return name;
};

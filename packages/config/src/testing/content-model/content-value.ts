import { faker } from '@faker-js/faker';

import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TRuleScope } from '@shinefold/config/content-model';

import { mockContentModelContext } from './content-model-context';

export const mockContentKey = (): string => faker.string.alphanumeric(12);

export const mockReference = () => ({ _ref: faker.string.alphanumeric(20) });

export const mockLocalizedEntry = <TValue>(
  language: TLocaleIsoCode,
  value: TValue,
) => ({ _key: mockContentKey(), language, value });

export const mockTextBlock = (...texts: string[]) => ({
  _type: 'block',
  _key: mockContentKey(),
  children: texts.map((text) => ({
    _type: 'span',
    _key: mockContentKey(),
    text,
  })),
  markDefs: [],
});

export const mockRuleScope = (
  overrides: Partial<TRuleScope> = {},
): TRuleScope => ({
  document: {},
  parent: {},
  value: undefined,
  context: mockContentModelContext(),
  params: {},
  ...overrides,
});

import type { SANITY_SYSTEM_FIELD } from '@shinefold/config/constants';
import type { TValueOf } from '@shinefold/config/utils';

export type TContentDocument = {
  _id: string;
  _type: string;
  language?: string;
  [field: string]: unknown;
};

type TSanitySystemField = TValueOf<typeof SANITY_SYSTEM_FIELD>;

export type TWithoutSanitySystemFields<TDocument> = Omit<
  TDocument,
  TSanitySystemField
>;

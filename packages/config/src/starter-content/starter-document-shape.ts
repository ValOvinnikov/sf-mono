import type {
  TModuleKind,
  TWithoutSanitySystemFields,
} from '@shinefold/config/types';

export type TStarterDocument<
  TDocument extends { _id: string; _type: string },
  TRequiredField extends keyof TDocument,
> = TWithoutSanitySystemFields<TDocument> &
  Required<Pick<TDocument, TRequiredField>>;

export type TStarterModuleSlot<
  TTemplate extends { modules?: readonly unknown[] },
> = {
  _key: string;
  _ref: string;
  _type: TModuleKind<TTemplate>;
};

export type TStarterTemplate<
  TTemplate extends {
    _id: string;
    _type: string;
    title?: string;
    modules?: readonly unknown[];
  },
> = Omit<TStarterDocument<TTemplate, 'title'>, 'modules'> & {
  modules?: TStarterModuleSlot<TTemplate>[];
};

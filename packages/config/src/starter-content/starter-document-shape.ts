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

export type TStarterModuleList<
  TDocument extends {
    _id: string;
    _type: string;
    modules?: readonly unknown[];
  },
  TRequiredField extends keyof TDocument,
> = Omit<TStarterDocument<TDocument, TRequiredField>, 'modules'> & {
  modules?: TStarterModuleSlot<TDocument>[];
};

export type TStarterTemplate<
  TTemplate extends {
    _id: string;
    _type: string;
    title?: string;
    modules?: readonly unknown[];
  },
> = TStarterModuleList<TTemplate, 'title'>;

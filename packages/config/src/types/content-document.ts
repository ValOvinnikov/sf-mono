export type TContentDocument = {
  _id: string;
  _type: string;
  language?: string;
  [field: string]: unknown;
};

type TSanitySystemField = '_createdAt' | '_updatedAt' | '_rev';

export type TWithoutSanitySystemFields<TDocument> = Omit<
  TDocument,
  TSanitySystemField
>;

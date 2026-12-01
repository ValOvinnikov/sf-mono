export type TContentDocument = {
  _id: string;
  _type: string;
  language?: string;
  [field: string]: unknown;
};

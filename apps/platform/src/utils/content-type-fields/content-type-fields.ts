import {
  findContentType,
  type TNamedField,
} from '@shinefold/config/content-model';

export const contentTypeFields = (typeName: string): readonly TNamedField[] => {
  const type = findContentType(typeName);

  return type && 'fields' in type ? type.fields : [];
};

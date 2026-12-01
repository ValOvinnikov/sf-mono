import { faker } from '@faker-js/faker';
import { fromKeys } from 'remeda';

export const mockUniqueSlugs = <const TKeys extends readonly string[]>(
  keys: TKeys,
) => {
  const slugs = faker.helpers.uniqueArray(
    () => faker.lorem.word(),
    keys.length,
  );

  return fromKeys(keys, (key) => slugs[keys.indexOf(key)] ?? '');
};

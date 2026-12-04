import { makeEnTranslator } from '@platform/testing/en-translator';

const tList = makeEnTranslator('contentList');

export const rowMenuName = (title: string) => ({
  name: tList('rowActionsLabel', { title }),
});

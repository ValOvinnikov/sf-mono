import { makeEnTranslator } from '@platform/testing/en-translator';

import { untitledContentTitle } from './untitled-content-title';

const tEditor = makeEnTranslator('contentEditor');
const tModel = makeEnTranslator('contentModel');

describe(untitledContentTitle, () => {
  it.each([
    { typeName: 'blog_topic', expected: 'Untitled topic' },
    { typeName: 'block_faq', expected: 'Untitled FAQ item' },
    { typeName: 'page_post', expected: 'Untitled post' },
  ])('names an untitled $typeName "$expected"', ({ typeName, expected }) => {
    expect(untitledContentTitle(tEditor, tModel, typeName)).toBe(expected);
  });
});

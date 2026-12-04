import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import type { TLooseTranslator } from '@platform/utils/loose-translator/loose-translator';

const inSentence = (title: string) =>
  title
    .split(' ')
    .map((word) => (word === word.toUpperCase() ? word : word.toLowerCase()))
    .join(' ');

export const contentTypeNames = (
  tModel: TLooseTranslator,
  typeName: string,
) => {
  const type = tModel(contentModelCopy.typeTitle(typeName));

  return { type, typeInSentence: inSentence(type) };
};

export const untitledContentTitle = (
  tEditor: TLooseTranslator,
  tModel: TLooseTranslator,
  typeName: string,
) => tEditor('untitled', { typeName, ...contentTypeNames(tModel, typeName) });

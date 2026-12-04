import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import type { TLooseTranslator } from '@platform/utils/loose-translator/loose-translator';

const inSentence = (title: string) =>
  title
    .split(' ')
    .map((word) => (word === word.toUpperCase() ? word : word.toLowerCase()))
    .join(' ');

export const typeInSentence = (tModel: TLooseTranslator, typeName: string) =>
  inSentence(tModel(contentModelCopy.typeTitle(typeName)));

export const untitledContentTitle = (
  tEditor: TLooseTranslator,
  tModel: TLooseTranslator,
  typeName: string,
) => {
  const type = tModel(contentModelCopy.typeTitle(typeName));

  return tEditor('untitled', {
    typeName,
    type,
    typeInSentence: inSentence(type),
  });
};

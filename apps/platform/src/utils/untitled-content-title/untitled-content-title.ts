import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import type { TLooseTranslator } from '@platform/utils/loose-translator/loose-translator';

export const untitledContentTitle = (
  tEditor: TLooseTranslator,
  tModel: TLooseTranslator,
  typeName: string,
) => {
  const type = tModel(contentModelCopy.typeTitle(typeName));

  return tEditor('untitled', {
    typeName,
    type,
    typeInSentence: type.toLowerCase(),
  });
};

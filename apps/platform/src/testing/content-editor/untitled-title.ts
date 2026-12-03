import { makeEnTranslator } from '@platform/testing/en-translator';
import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';

export const mockUntitledTitle = (typeName: string) =>
  untitledContentTitle(
    makeEnTranslator('contentEditor'),
    makeEnTranslator('contentModel'),
    typeName,
  );

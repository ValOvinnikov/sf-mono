import { LANGUAGE_FIELD } from './language-fields';

export const TRANSLATION_METADATA_TYPE = 'translation.metadata';

export const buildTranslationReference = (
  language: string,
  documentId: string,
  schemaType: string,
) => ({
  _key: crypto.randomUUID(),
  _type: 'internationalizedArrayReferenceValue',
  [LANGUAGE_FIELD]: language,
  value: {
    _type: 'reference',
    _ref: documentId,
    _weak: true,
    _strengthenOnPublish: { type: schemaType },
  },
});

import { LANGUAGE_FIELD } from './language-fields';

export const TRANSLATION_METADATA_TYPE = 'translation.metadata';

export const buildTranslationReference = (
  language: string,
  documentId: string,
  schemaType: string,
) => ({
  _key: crypto.randomUUID(),
  _type: 'internationalizedArrayReferenceValue' as const,
  [LANGUAGE_FIELD]: language,
  value: {
    _type: 'reference' as const,
    _ref: documentId,
    _weak: true,
    _strengthenOnPublish: { type: schemaType },
  },
});

import type {
  Module_contactForm,
  Module_cookieSettings,
  Module_embed,
  Module_newsletter,
  Module_postFeatured,
  Module_postRelated,
  TranslationMetadata,
} from '@shinefold/config/content-model/generated/content-types';

import type { TStarterDocumentUnion, TStarterModule } from './starter-document';
import type { TStarterDocument } from './starter-document-shape';

export type TQaDocumentUnion =
  | TStarterDocumentUnion
  | TStarterModule<Module_contactForm>
  | TStarterModule<Module_cookieSettings>
  | TStarterModule<Module_embed>
  | TStarterModule<Module_newsletter>
  | TStarterModule<Module_postFeatured>
  | TStarterModule<Module_postRelated>
  | TStarterDocument<TranslationMetadata, 'translations' | 'schemaTypes'>;

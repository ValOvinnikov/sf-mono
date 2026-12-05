import type {
  Module_contactForm,
  Module_cookieSettings,
  Module_embed,
  Module_newsletter,
  Module_postFeatured,
  Module_postRelated,
  Page_post,
  TranslationMetadata,
} from '@shinefold/config/content-model/generated/content-types';

import type {
  TStarterDocumentUnion,
  TStarterModule,
  TStarterPost,
} from './starter-document';
import type {
  TStarterDocument,
  TStarterModuleSlot,
} from './starter-document-shape';

export type TQaPost = Omit<TStarterPost, 'modules'> & {
  modules?: TStarterModuleSlot<Page_post>[];
};

export type TQaDocumentUnion =
  | TStarterDocumentUnion
  | TQaPost
  | TStarterModule<Module_contactForm>
  | TStarterModule<Module_cookieSettings>
  | TStarterModule<Module_embed>
  | TStarterModule<Module_newsletter>
  | TStarterModule<Module_postFeatured>
  | TStarterModule<Module_postRelated>
  | TStarterDocument<TranslationMetadata, 'translations' | 'schemaTypes'>;

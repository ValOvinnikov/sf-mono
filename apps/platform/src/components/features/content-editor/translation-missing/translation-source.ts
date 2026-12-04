import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import type { TLocaleIsoCode } from '@shinefold/config/constants';

export type TTranslationSource = {
  tenantId: string;
  section: TEditableContentSection;
  documentId: string;
  language: TLocaleIsoCode;
};

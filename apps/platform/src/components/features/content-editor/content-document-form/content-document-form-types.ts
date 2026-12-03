import type { TPublishContent } from '@platform/server/content/publish-content-result';
import type { TSaveContentDraft } from '@platform/server/content/save-content-draft-action';
import type { TReferencedDocuments } from '@platform/utils/reference-candidate/reference-candidate';
import type { TCurrency } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';

export type TContentDocumentActions = {
  saveDraft: TSaveContentDraft;
  publishContent: TPublishContent;
};

export type TContentReferences = {
  tenantId: string;
  documents: TReferencedDocuments;
};

export type TContentEditorSite = {
  address: string;
  currency: TMaybeUndefined<TCurrency>;
  pageAddresses?: Record<string, string>;
};

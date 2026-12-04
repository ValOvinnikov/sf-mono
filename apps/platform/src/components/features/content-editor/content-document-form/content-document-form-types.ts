import type { TNewContentDocumentResult } from '@platform/server/content/content-document-action-input';
import type { TContentTrashResult } from '@platform/server/content/content-trash-access';
import type { TPublishContent } from '@platform/server/content/publish-content-result';
import type { TRevertContent } from '@platform/server/content/revert-content-result';
import type { TSaveContentDraft } from '@platform/server/content/save-content-draft-result';
import type { TReferencedDocuments } from '@platform/utils/reference-candidate/reference-candidate';
import type { TCurrency } from '@shinefold/config/constants';
import type { TContentModelContext } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';

export type TContentDocumentActions = {
  saveDraft: TSaveContentDraft;
  publishContent?: TPublishContent;
  moveToTrash?: () => Promise<TContentTrashResult>;
};

export type TDocumentRevertActions = {
  unpublish: TRevertContent;
  discardChanges: TRevertContent;
};

export type TDocumentDuplicate = {
  request: () => Promise<TNewContentDocumentResult>;
  listPath: string;
};

export type TContentReferences = {
  tenantId: string;
  documents: TReferencedDocuments;
};

export type TContentEditorSite = {
  address: string;
  currency: TMaybeUndefined<TCurrency>;
  pageAddresses?: Record<string, string>;
  hiddenFieldNames?: readonly string[];
};

export type TContentDocumentSetup = {
  context: TContentModelContext;
  references: TContentReferences;
  site: TContentEditorSite;
};

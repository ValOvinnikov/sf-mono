import type { TContentTrashResult } from '@platform/server/content/content-trash-access';
import type { TPublishContent } from '@platform/server/content/publish-content-result';
import type { TSaveContentDraft } from '@platform/server/content/save-content-draft-action';

export type TContentDocumentActions = {
  saveDraft: TSaveContentDraft;
  publishContent: TPublishContent;
  moveToTrash?: () => Promise<TContentTrashResult>;
};

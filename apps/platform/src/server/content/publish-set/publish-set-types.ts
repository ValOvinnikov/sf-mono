import type { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import type { TPublishContentResult } from '@platform/server/content/publish-content-result';
import type { TSectionMember } from '@platform/utils/section-members/section-members';
import type { ACTION_OUTCOME } from '@shinefold/config';
import type { TContentProblem } from '@shinefold/config/content-model';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import type { TContentDocumentEntry } from '@shinefold/db/queries/content-documents';
import { z } from 'zod';

export const revisionsRecordSchema = z.record(
  z.string(),
  z.number().int().nonnegative(),
);

export const publishSetInputSchema = z.object({
  revision: z.number().int().nonnegative(),
  memberRevisions: revisionsRecordSchema,
  isEverywhere: z.boolean(),
});

export type TPublishSetInput = z.infer<typeof publishSetInputSchema>;

export type TPublishSetDocument = {
  id: string;
  revision: number;
  document: TContentDocument;
  stored: Pick<TContentDocumentEntry, 'revision' | 'updatedAt'>;
};

export type TPublishSetMember = TPublishSetDocument &
  TSectionMember & { title: TMaybeUndefined<string> };

export type TPublishDocumentSet = {
  root: TPublishSetDocument & { hasDraft: boolean };
  members: TPublishSetMember[];
};

export type TSharedChangePage = {
  id: string;
  type: string;
  title: TMaybeUndefined<string>;
};

export type TSharedChange = {
  id: string;
  type: string;
  title: TMaybeUndefined<string>;
  pages: TSharedChangePage[];
};

type TSharedChangesRefusal = {
  outcome: typeof ACTION_OUTCOME.REFUSED;
  reason: typeof CONTENT_PUBLISH_REFUSAL.SHARED_CHANGES;
  sharedChanges: TSharedChange[];
};

export type TPublishedSetDocument = Pick<
  TPublishSetDocument,
  'id' | 'revision'
>;

export type TPublishSetResult =
  | {
      outcome: typeof ACTION_OUTCOME.SUCCESS;
      revision: number;
      published: TPublishedSetDocument[];
      problems: TContentProblem[];
    }
  | TSharedChangesRefusal
  | Exclude<TPublishContentResult, { outcome: typeof ACTION_OUTCOME.SUCCESS }>;

export type TPublishSet = (
  input: TPublishSetInput,
) => Promise<TPublishSetResult>;

export type TPublishSetActions = {
  publish: TPublishSet;
  copyForThisPage?: TPublishSet;
};

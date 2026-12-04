'use server';

import { CONTENT_SECTION } from '@platform/constants/content-editor';

import { sharedChangesCheck } from './publish-set/find-shared-changes';
import type {
  TPublishSetInput,
  TPublishSetResult,
} from './publish-set/publish-set-types';
import { publishSetCheckedBy } from './publish-set/run-page-publish-set';

export const publishWithSectionsAction = async (
  tenantId: string,
  documentId: string,
  input: TPublishSetInput,
): Promise<TPublishSetResult> =>
  publishSetCheckedBy(
    { tenantId, section: CONTENT_SECTION.PAGES, documentId },
    input,
    sharedChangesCheck,
  );

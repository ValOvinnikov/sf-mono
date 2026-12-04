'use server';

import {
  CONTENT_SECTION,
  NAVIGATION_DOCUMENT_ID,
} from '@platform/constants/content-editor';

import { sharedLinkChangesCheck } from './publish-set/find-shared-link-changes';
import type {
  TPublishSetInput,
  TPublishSetResult,
} from './publish-set/publish-set-types';
import { publishSetCheckedBy } from './publish-set/run-page-publish-set';

export const publishNavigationAction = async (
  tenantId: string,
  input: TPublishSetInput,
): Promise<TPublishSetResult> =>
  publishSetCheckedBy(
    {
      tenantId,
      section: CONTENT_SECTION.NAVIGATION,
      documentId: NAVIGATION_DOCUMENT_ID,
    },
    input,
    sharedLinkChangesCheck,
  );

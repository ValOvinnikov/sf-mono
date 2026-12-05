'use server';

import { SINGLETON_EDITORS } from '@platform/constants/content-section-editors';
import type { TLinkSetSection } from '@platform/constants/link-set-sections';

import { sharedLinkChangesCheck } from './publish-set/find-shared-changes';
import type {
  TPublishSetInput,
  TPublishSetResult,
} from './publish-set/publish-set-types';
import { publishSetCheckedBy } from './publish-set/run-page-publish-set';

export const publishLinkSetAction = async (
  tenantId: string,
  section: TLinkSetSection,
  input: TPublishSetInput,
): Promise<TPublishSetResult> =>
  publishSetCheckedBy(
    { tenantId, section, documentId: SINGLETON_EDITORS[section].documentId },
    input,
    sharedLinkChangesCheck,
  );

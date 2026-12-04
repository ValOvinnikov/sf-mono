'use server';

import {
  loadGuidePage,
  type TGuidePage,
} from '@platform/server/content-editor/load-guide-page';

import {
  loadForContentEditor,
  type TContentEditorLoadResult,
} from './load-for-content-editor';

export type TLoadGuidePageResult = TContentEditorLoadResult<TGuidePage>;

export const loadGuidePageAction = async (
  tenantId: string,
  pageId: string,
): Promise<TLoadGuidePageResult> =>
  loadForContentEditor(tenantId, pageId, (tenant) =>
    loadGuidePage(tenant.id, tenant.locale, pageId),
  );

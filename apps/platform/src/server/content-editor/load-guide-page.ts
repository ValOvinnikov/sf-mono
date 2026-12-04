import 'server-only';

import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import {
  findContentDocumentOfTypes,
  type TContentEditorDocument,
} from '@platform/server/content-editor/load-content-editor-document';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { queries } from '@shinefold/db';

export type TGuidePage = {
  loaded: TContentEditorDocument;
  defaultLanguagePage: TMaybeUndefined<TContentDocument>;
};

export const loadGuidePage = async (
  tenantId: string,
  defaultLanguage: TLocaleIsoCode,
  pageId: string,
): Promise<TMaybeUndefined<TGuidePage>> => {
  const loaded = await findContentDocumentOfTypes(
    tenantId,
    [ADDED_PAGE_TYPE],
    pageId,
  );

  return (
    loaded && {
      loaded,
      defaultLanguagePage: await queries.contentRules.getDefaultLanguagePage(
        tenantId,
        loaded.document,
        defaultLanguage,
      ),
    }
  );
};

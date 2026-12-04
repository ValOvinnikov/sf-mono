import 'server-only';

import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import {
  findContentDocumentOfTypes,
  type TContentEditorDocument,
} from '@platform/server/content-editor/load-content-editor-document';
import { contentRowLanguage } from '@platform/utils/content-row-language/content-row-language';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { isString } from '@shinefold/utils/primitives';

export type TGuidePage = {
  loaded: TContentEditorDocument;
  defaultLanguagePage: TMaybeUndefined<TContentDocument>;
};

const findDefaultLanguagePage = async (
  tenantId: string,
  pageId: string,
  defaultLanguage: TLocaleIsoCode,
): Promise<TMaybeUndefined<TContentDocument>> => {
  const translations =
    await queries.contentDocuments.listContentDocumentTranslations(
      tenantId,
      pageId,
    );
  const defaultPage = translations.find(
    ({ language, isInTrash }) => language === defaultLanguage && !isInTrash,
  );
  if (!defaultPage) return undefined;

  const entry = await queries.contentDocuments.getContentDocument(
    tenantId,
    defaultPage.id,
    CONTENT_COPY.DRAFT,
  );
  return entry?.document;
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
  if (!loaded) return undefined;

  const { language } = loaded.document;
  const isDefaultLanguage =
    contentRowLanguage(
      isString(language) ? language : undefined,
      defaultLanguage,
    ) === defaultLanguage;

  return {
    loaded,
    defaultLanguagePage: isDefaultLanguage
      ? undefined
      : await findDefaultLanguagePage(tenantId, pageId, defaultLanguage),
  };
};

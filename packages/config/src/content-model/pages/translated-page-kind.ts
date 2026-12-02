import {
  TRANSLATED_PAGES,
  type TDocumentKind,
  type TPageType,
} from '@shinefold/config/constants';

export const getTranslatedPageKind = (type: TPageType): TDocumentKind => {
  const page = TRANSLATED_PAGES.find((translated) => translated.type === type);

  if (!page) {
    throw new Error(`"${type}" is not a translated page type.`);
  }

  return page.kind;
};

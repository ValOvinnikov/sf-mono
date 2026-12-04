import {
  INTERNAL_REFERENCE_FIELD,
  LINK_LABEL_FIELD,
  LINK_TYPE_FIELD,
} from '@platform/utils/link-document-type/link-document-type';
import type { TReferencedDocuments } from '@platform/utils/reference-candidate/reference-candidate';
import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import { LINK_TYPE, type TLocaleIsoCode } from '@shinefold/config/constants';
import { readLocalizedValue } from '@shinefold/config/content-model';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import type { TValueOf } from '@shinefold/config/utils';
import { hasLength, isString } from '@shinefold/utils/primitives';

export type TMenuLinks = {
  links: Readonly<Record<string, TContentDocument>>;
  pages: TReferencedDocuments;
};

export const MENU_LINK_DESTINATION = {
  SITE_PAGE: 'SITE_PAGE',
  WEB_ADDRESS: 'WEB_ADDRESS',
  DELETED_PAGE: 'DELETED_PAGE',
  NOT_SET: 'NOT_SET',
} as const;

type TMenuLinkDestination = {
  kind: TValueOf<typeof MENU_LINK_DESTINATION>;
  pageTitle?: string;
};

export type TMenuLinkRow = {
  label: TMaybeUndefined<string>;
  destination: TMenuLinkDestination;
};

const destinationOf = (
  link: TContentDocument,
  pages: TReferencedDocuments,
): TMenuLinkDestination => {
  if (link[LINK_TYPE_FIELD] === LINK_TYPE.EXTERNAL) {
    return { kind: MENU_LINK_DESTINATION.WEB_ADDRESS };
  }

  const pageId = readReferenceId(link[INTERNAL_REFERENCE_FIELD]);
  if (!pageId) return { kind: MENU_LINK_DESTINATION.NOT_SET };

  const page = pages[pageId];

  return page
    ? { kind: MENU_LINK_DESTINATION.SITE_PAGE, pageTitle: page.title }
    : { kind: MENU_LINK_DESTINATION.DELETED_PAGE };
};

export const menuLinkRow = (
  link: TMaybeUndefined<TContentDocument>,
  pages: TReferencedDocuments,
  language: TLocaleIsoCode,
): TMenuLinkRow => {
  if (!link) {
    return {
      label: undefined,
      destination: { kind: MENU_LINK_DESTINATION.NOT_SET },
    };
  }

  const label = readLocalizedValue(link[LINK_LABEL_FIELD], language);

  return {
    label: isString(label) && hasLength(label) ? label : undefined,
    destination: destinationOf(link, pages),
  };
};

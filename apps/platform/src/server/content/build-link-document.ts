import 'server-only';

import { contentDocumentTitle } from '@platform/utils/content-document-title/content-document-title';
import {
  LINK_DOCUMENT_TYPE,
  linkDocumentFields,
  linkPageReferenceField,
} from '@platform/utils/link-document-type/link-document-type';
import { writeLocalizedFieldValue } from '@platform/utils/localized-field-value/localized-field-value';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import {
  CONTENT_RULE,
  LINK_TYPE,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import { type TField, TITLE_FIELD } from '@shinefold/config/content-model';
import type {
  InternationalizedArrayStringValue,
  Link,
} from '@shinefold/config/content-model/generated/content-types';
import { reference } from '@shinefold/config/starter-content/starter-fields';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { isOneOf } from '@shinefold/utils/primitives';
import { truncate } from 'remeda';

const LOCALIZED_STRING_ENTRY: InternationalizedArrayStringValue['_type'] =
  'internationalizedArrayStringValue';
const LABEL_FIELD: keyof Link = 'label';

export type TLinkDestination =
  | { linkType: typeof LINK_TYPE.INTERNAL; pageId: string }
  | {
      linkType: typeof LINK_TYPE.EXTERNAL;
      url: string;
      openInNewTab: boolean;
    };

const maxLengths = ({ rules = [] }: TField): number[] =>
  rules.flatMap((rule) =>
    'limit' in rule && rule.code === CONTENT_RULE.MAX_LENGTH
      ? [rule.limit]
      : [],
  );

const fitName = (name: string): string =>
  truncate(
    name,
    Math.min(
      ...linkDocumentFields()
        .filter(({ name: field }) => isOneOf([TITLE_FIELD, LABEL_FIELD], field))
        .flatMap(maxLengths),
    ),
  );

const toLocalizedString = (language: TLocaleIsoCode, value: string) =>
  writeLocalizedFieldValue(undefined, language, LOCALIZED_STRING_ENTRY, value);

const addressName = (url: string): string => {
  if (!URL.canParse(url)) return url;

  const { host, pathname } = new URL(url);

  return pathname === '/' ? host : `${host}${pathname}`;
};

const buildLinkDocument = (
  name: string,
  language: TLocaleIsoCode,
  destination: TLinkDestination,
): TContentDocument => ({
  _id: crypto.randomUUID(),
  _type: LINK_DOCUMENT_TYPE,
  title: fitName(name),
  label: toLocalizedString(language, fitName(name)),
  ...(destination.linkType === LINK_TYPE.INTERNAL
    ? {
        linkType: destination.linkType,
        internalReference: reference(destination.pageId),
      }
    : {
        linkType: destination.linkType,
        url: toLocalizedString(language, destination.url),
        openInNewTab: destination.openInNewTab,
      }),
});

export const linkDocumentFor = async (
  { id: tenantId, locale }: Pick<TPlatformTenant, 'id' | 'locale'>,
  destination: TLinkDestination,
): Promise<TMaybeUndefined<TContentDocument>> => {
  if (destination.linkType === LINK_TYPE.EXTERNAL) {
    return buildLinkDocument(addressName(destination.url), locale, destination);
  }

  const page = await queries.contentDocuments.getContentDocument(
    tenantId,
    destination.pageId,
    CONTENT_COPY.DRAFT,
  );
  if (
    !page ||
    !isOneOf(linkPageReferenceField()?.to ?? [], page.document._type)
  ) {
    return undefined;
  }

  const name =
    contentDocumentTitle(page.document, locale) ?? destination.pageId;

  return buildLinkDocument(name, locale, destination);
};

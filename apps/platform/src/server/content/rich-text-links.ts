import 'server-only';

import { contentDocumentTitle } from '@platform/utils/content-document-title/content-document-title';
import { LINK_DOCUMENT_TYPE } from '@platform/utils/link-document-type/link-document-type';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import { LINK_TYPE, type TLocaleIsoCode } from '@shinefold/config/constants';
import {
  readLocalizedString,
  readObject,
  SLUG_FIELD,
} from '@shinefold/config/content-model';
import { pageHref } from '@shinefold/config/routes';
import type {
  TContentDocument,
  TMaybeNull,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { isString } from '@shinefold/utils/primitives';
import { indexBy, unique } from 'remeda';

import type { TLinkDestination } from './build-link-document';
import type { TRichTextLink, TRichTextLinkPage } from './rich-text-link-result';

type TLinkTenant = Pick<TPlatformTenant, 'id' | 'locale'>;

const readSlug = (page: TContentDocument): TMaybeNull<string> => {
  const { current } = readObject(page[SLUG_FIELD]);

  return isString(current) ? current : null;
};

const loadPage = async (
  tenant: TLinkTenant,
  pageId: string,
): Promise<TRichTextLinkPage & { isDeleted: boolean }> => {
  const [entry, published] = await Promise.all(
    [CONTENT_COPY.DRAFT, CONTENT_COPY.PUBLISHED].map((copy) =>
      queries.contentDocuments.getContentDocument(tenant.id, pageId, copy),
    ),
  );

  return {
    id: pageId,
    isDeleted: !entry,
    isPublished: Boolean(published),
    title: entry && contentDocumentTitle(entry.document, tenant.locale),
    address: entry && pageHref(entry.document._type, readSlug(entry.document)),
  };
};

export const summarizeLinks = async (
  tenant: TLinkTenant,
  links: readonly TContentDocument[],
  publishedIds: ReadonlySet<string>,
): Promise<TRichTextLink[]> => {
  const pageIds = unique(
    links.flatMap(({ internalReference }) => {
      const pageId = readReferenceId(internalReference);

      return pageId ? [pageId] : [];
    }),
  );
  const pages = indexBy(
    await Promise.all(pageIds.map((pageId) => loadPage(tenant, pageId))),
    ({ id }) => id,
  );

  return links.map((link) => {
    const isInternal = link.linkType !== LINK_TYPE.EXTERNAL;
    const pageId = readReferenceId(link.internalReference);
    const page = isInternal && pageId ? pages[pageId] : undefined;

    return {
      id: link._id,
      title: contentDocumentTitle(link, tenant.locale),
      linkType: isInternal ? LINK_TYPE.INTERNAL : LINK_TYPE.EXTERNAL,
      page: page && {
        id: page.id,
        title: page.title,
        address: page.address,
        isPublished: page.isPublished,
      },
      url: isInternal
        ? undefined
        : readLocalizedString(link.url, tenant.locale),
      openInNewTab: !isInternal && Boolean(link.openInNewTab),
      isPublished: publishedIds.has(link._id),
      isPageDeleted: isInternal && (!page || page.isDeleted),
    };
  });
};

export const listPublishedLinks = async (
  tenantId: string,
): Promise<TContentDocument[]> =>
  (
    await queries.contentDocuments.listContentDocuments(
      tenantId,
      CONTENT_COPY.PUBLISHED,
      LINK_DOCUMENT_TYPE,
    )
  ).map(({ document }) => document);

const isSameDestination = (
  link: TContentDocument,
  destination: TLinkDestination,
  language: TLocaleIsoCode,
): boolean => {
  if (destination.linkType === LINK_TYPE.INTERNAL) {
    return (
      link.linkType !== LINK_TYPE.EXTERNAL &&
      readReferenceId(link.internalReference) === destination.pageId
    );
  }

  return (
    link.linkType === LINK_TYPE.EXTERNAL &&
    readLocalizedString(link.url, language) === destination.url &&
    Boolean(link.openInNewTab) === destination.openInNewTab
  );
};

export const findReusableLink = (
  published: readonly TContentDocument[],
  destination: TLinkDestination,
  language: TLocaleIsoCode,
): TMaybeUndefined<TContentDocument> =>
  published.find((link) => isSameDestination(link, destination, language));

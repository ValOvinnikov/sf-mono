'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { useRichTextLinks } from '@platform/components/features/content-editor/fields/rich-text-field/components/links-provider/rich-text-links-provider';
import type { TLinkCardTarget } from '@platform/components/features/content-editor/fields/rich-text-field/components/links-provider/use-link-card';
import { RICH_TEXT_LINK_HEALTH } from '@platform/constants/rich-text-link';
import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import { tenantSiteUrl } from '@platform/utils/routes/routes';
import {
  LINK_TYPE,
  PORTABLE_TEXT_BLOCK_TYPE,
} from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

type TLinkCardDetails = {
  name: TMaybeUndefined<string>;
  address: TMaybeUndefined<string>;
  href: TMaybeUndefined<string>;
  opensInNewTab: boolean;
  warning: TMaybeUndefined<string>;
};

export const useLinkCardDetails = ({
  annotation,
}: TLinkCardTarget): TLinkCardDetails => {
  const t = useTranslations('contentEditor.richText.link');
  const { linkOf, healthOf } = useRichTextLinks();
  const {
    site: { address: siteAddress },
  } = useContentDocumentForm();

  if (annotation._type === PORTABLE_TEXT_BLOCK_TYPE.COOKIE_PREFERENCES_LINK) {
    return {
      name: t('opensCookieSettings'),
      address: undefined,
      href: undefined,
      opensInNewTab: false,
      warning: undefined,
    };
  }

  const linkId = readReferenceId(annotation.link);
  const health = healthOf(linkId);
  const link = linkOf(linkId);
  const isLive = health === RICH_TEXT_LINK_HEALTH.LIVE;
  const isExternal = link?.linkType === LINK_TYPE.EXTERNAL;
  const address = isExternal ? link.url : link?.page?.address;
  const isPageDraft = link?.page?.isPublished === false;
  const notPublished = isPageDraft ? t('card.notPublished') : undefined;
  const siteHref = isExternal
    ? address
    : `${tenantSiteUrl(siteAddress)}${address}`;

  return {
    name: link && (link.title ?? link.page?.title),
    address,
    href: isLive && !isPageDraft && address ? siteHref : undefined,
    opensInNewTab: Boolean(link?.openInNewTab),
    warning: isLive ? notPublished : t(`broken.${health}`),
  };
};

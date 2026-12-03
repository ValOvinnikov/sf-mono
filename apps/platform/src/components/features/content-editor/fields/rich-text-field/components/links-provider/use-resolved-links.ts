'use client';

import {
  RICH_TEXT_LINK_HEALTH,
  type TRichTextLinkHealth,
} from '@platform/constants/rich-text-link';
import { resolveRichTextLinksAction } from '@platform/server/content/resolve-rich-text-links-action';
import type { TRichTextLink } from '@platform/server/content/rich-text-link-result';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';
import { useEffect, useState } from 'react';
import { indexBy } from 'remeda';

import { readLinkRefIds } from './read-link-ref-ids';

type TResolvedLinks = {
  askedIds: ReadonlySet<string>;
  links: Readonly<Record<string, TRichTextLink>>;
};

export const useResolvedLinks = (
  tenantId: string,
  initialValue: readonly unknown[],
) => {
  const [initialIds] = useState(() => readLinkRefIds(initialValue));
  const [resolved, setResolved] = useState<TResolvedLinks>({
    askedIds: new Set(),
    links: {},
  });

  useEffect(() => {
    if (!hasLength(initialIds)) return;

    let isCurrent = true;
    void resolveRichTextLinksAction({ tenantId, linkIds: initialIds }).then(
      (result) => {
        if (!isCurrent || !result.isLoaded) return;
        setResolved(({ links }) => ({
          askedIds: new Set(initialIds),
          links: {
            ...links,
            ...indexBy(result.links, ({ id }) => id),
          },
        }));
      },
    );

    return () => {
      isCurrent = false;
    };
  }, [tenantId, initialIds]);

  const linkOf = (linkId: TMaybeUndefined<string>) =>
    linkId ? resolved.links[linkId] : undefined;

  const healthOf = (linkId: TMaybeUndefined<string>): TRichTextLinkHealth => {
    if (!linkId) return RICH_TEXT_LINK_HEALTH.LINK_DELETED;
    if (!resolved.askedIds.has(linkId)) return RICH_TEXT_LINK_HEALTH.LIVE;

    const link = resolved.links[linkId];
    if (!link) return RICH_TEXT_LINK_HEALTH.LINK_DELETED;

    return link.isPageDeleted
      ? RICH_TEXT_LINK_HEALTH.PAGE_DELETED
      : RICH_TEXT_LINK_HEALTH.LIVE;
  };

  const rememberLink = (link: TRichTextLink) =>
    setResolved(({ askedIds, links }) => ({
      askedIds,
      links: { ...links, [link.id]: link },
    }));

  return { linkOf, healthOf, rememberLink };
};

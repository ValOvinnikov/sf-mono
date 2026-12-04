'use client';

import {
  RICH_TEXT_LINK_TARGET,
  type TRichTextLinkTarget,
} from '@platform/constants/rich-text-link';
import type { TRichTextLink } from '@platform/server/content/rich-text-link-result';
import { saveRichTextLinkAction } from '@platform/server/content/save-rich-text-link-action';
import { isOutcomeInvalid, isOutcomeSuccess } from '@shinefold/config';
import { LINK_TYPE, type TContentRule } from '@shinefold/config/constants';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { useState, useTransition } from 'react';

const initialTarget = (
  link: TMaybeUndefined<TRichTextLink>,
): TRichTextLinkTarget =>
  link?.linkType === LINK_TYPE.EXTERNAL
    ? RICH_TEXT_LINK_TARGET.ADDRESS
    : RICH_TEXT_LINK_TARGET.PAGE;

const linkSummary = (
  linkId: string,
  fields: Partial<TRichTextLink>,
): TRichTextLink => ({
  id: linkId,
  title: undefined,
  linkType: LINK_TYPE.INTERNAL,
  page: undefined,
  url: undefined,
  openInNewTab: false,
  isPublished: true,
  isPageDeleted: false,
  ...fields,
});

type TLinkDialogFormInput = {
  tenantId: string;
  link: TMaybeUndefined<TRichTextLink>;
  onLinked: (link: TRichTextLink) => void;
};

export const useLinkDialogForm = ({
  tenantId,
  link,
  onLinked,
}: TLinkDialogFormInput) => {
  const [target, setTarget] = useState(() => initialTarget(link));
  const [pageId, setPageId] = useState(link?.page?.id);
  const [savedLink, setSavedLink] = useState<TMaybeNull<TRichTextLink>>(null);
  const [url, setUrl] = useState(link?.url ?? '');
  const [openInNewTab, setOpenInNewTab] = useState(link?.openInNewTab ?? false);
  const [urlProblem, setUrlProblem] = useState<TMaybeUndefined<TContentRule>>();
  const [hasFailed, setHasFailed] = useState(false);
  const [isPending, startTransition] = useTransition();

  const saveDestination = (
    destination: Parameters<typeof saveRichTextLinkAction>[0]['destination'],
    toLink: (linkId: string) => TRichTextLink,
  ) =>
    startTransition(async () => {
      setHasFailed(false);
      setUrlProblem(undefined);
      const result = await saveRichTextLinkAction({ tenantId, destination });

      if (isOutcomeSuccess(result)) {
        onLinked(toLink(result.linkId));
      } else if (isOutcomeInvalid(result) && result.fieldErrors.url) {
        setUrlProblem(result.fieldErrors.url.reason);
      } else {
        setHasFailed(true);
      }
    });

  const save = () => {
    if (target === RICH_TEXT_LINK_TARGET.SAVED) {
      if (savedLink) onLinked(savedLink);
      return;
    }

    if (target === RICH_TEXT_LINK_TARGET.PAGE) {
      if (!pageId) return;
      saveDestination({ linkType: LINK_TYPE.INTERNAL, pageId }, (linkId) =>
        linkSummary(linkId, {
          page: {
            id: pageId,
            title: undefined,
            address: undefined,
            isPublished: true,
          },
        }),
      );
      return;
    }

    saveDestination(
      { linkType: LINK_TYPE.EXTERNAL, url, openInNewTab },
      (linkId) =>
        linkSummary(linkId, {
          linkType: LINK_TYPE.EXTERNAL,
          url: url.trim(),
          openInNewTab,
        }),
    );
  };

  const canSave =
    (target === RICH_TEXT_LINK_TARGET.PAGE && Boolean(pageId)) ||
    (target === RICH_TEXT_LINK_TARGET.SAVED && Boolean(savedLink)) ||
    target === RICH_TEXT_LINK_TARGET.ADDRESS;

  return {
    target,
    setTarget,
    page: { pageId, setPageId },
    saved: { savedLink, setSavedLink },
    address: { url, setUrl, openInNewTab, setOpenInNewTab, urlProblem },
    hasFailed,
    isPending,
    canSave,
    save,
  };
};

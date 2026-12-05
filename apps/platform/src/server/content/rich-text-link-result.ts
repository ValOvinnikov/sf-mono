import type { ACTION_OUTCOME, TOutcome } from '@shinefold/config';
import type { TContentRule, TLinkType } from '@shinefold/config/constants';
import type { TFieldErrors, TMaybeUndefined } from '@shinefold/config/types';

export type TRichTextLinkPage = {
  id: string;
  title: TMaybeUndefined<string>;
  address: TMaybeUndefined<string>;
  isPublished: boolean;
};

export type TRichTextLink = {
  id: string;
  title: TMaybeUndefined<string>;
  linkType: TLinkType;
  page: TMaybeUndefined<TRichTextLinkPage>;
  url: TMaybeUndefined<string>;
  openInNewTab: boolean;
  isPublished: boolean;
  isPageDeleted: boolean;
};

export type TRichTextLinksResult =
  { isLoaded: true; links: TRichTextLink[] } | { isLoaded: false };

export type TSaveRichTextLinkResult =
  | { outcome: typeof ACTION_OUTCOME.SUCCESS; linkId: string }
  | {
      outcome: typeof ACTION_OUTCOME.INVALID;
      fieldErrors: TFieldErrors<'url', TContentRule>;
    }
  | TOutcome<typeof ACTION_OUTCOME.SERVER_ERROR>;

export type TSavePastedRichTextLinksResult =
  | { outcome: typeof ACTION_OUTCOME.SUCCESS; linkIds: Record<string, string> }
  | TOutcome<
      typeof ACTION_OUTCOME.INVALID | typeof ACTION_OUTCOME.SERVER_ERROR
    >;

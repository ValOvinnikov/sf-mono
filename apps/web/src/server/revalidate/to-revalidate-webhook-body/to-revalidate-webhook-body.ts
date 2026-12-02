import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config';
import type { TPublishedCopy } from '@web/server/revalidate/content-change-body/content-change-body';
import type { IRevalidateWebhookBody } from '@web/server/revalidate/is-revalidate-webhook-body/is-revalidate-webhook-body';

type TPublishedChange = {
  before: TMaybeNull<TPublishedCopy>;
  after: TMaybeNull<TPublishedCopy>;
};

const toRedirectFields = (
  current: TPublishedCopy,
  before: TMaybeNull<TPublishedCopy>,
) =>
  current._type === 'redirect'
    ? {
        source: current.source,
        previousSource: before?.source,
        language: current.language,
        previousLanguage: before?.language,
        isPrefix: current.isPrefix ?? false,
        previousIsPrefix: before?.isPrefix ?? false,
      }
    : {};

/** Gives a store publish the body `REVALIDATE_WEBHOOK_PROJECTION` gives the Sanity webhook. */
export const toRevalidateWebhookBody = ({
  before,
  after,
}: TPublishedChange): TMaybeUndefined<IRevalidateWebhookBody> => {
  const current = after ?? before;
  if (!current) {
    return undefined;
  }
  const { _type, _id } = current;
  return {
    _type,
    _id,
    slug: current.slug?.current,
    previousSlug: before?.slug?.current,
    ...toRedirectFields(current, before),
  };
};

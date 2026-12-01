import {
  LANDING_PAGE_MAX_DEPTH,
  REDIRECT_STATUS,
} from '@shinefold/config/constants';
import {
  descendantPaths,
  planLandingRedirects,
  type TExistingRedirect,
  type TLandingDescendant,
  type TRedirectPlan,
  toPath,
} from '@shinefold/config/content-model';
import type { TMaybeNull, TNullable } from '@shinefold/config/types';
import { PAGE_LANDING_TYPE } from '@shinefold/studio/schema-types/documents/pages/landing/landing-type';
import { REDIRECT_TYPE } from '@shinefold/studio/schema-types/documents/redirect/redirect-type';
import { LANGUAGE_FIELD } from '@shinefold/studio/schema-types/fields/language-field/language-field';
import {
  flattenLandingParentChain,
  LANDING_PARENT_CHAIN_PROJECTION,
  type TLandingParentChainNode,
} from '@shinefold/studio/schema-types/queries/landing-parent-chain/landing-parent-chain';
import { hasLength, isString } from '@shinefold/utils/primitives';
import { getPublishedId, type SanityClient } from 'sanity';

type TLandingPlacement = {
  published: TMaybeNull<TLandingParentChainNode>;
  parent: TMaybeNull<TLandingParentChainNode>;
  descendants: TMaybeNull<TLandingDescendant[]>;
  redirects: TMaybeNull<TExistingRedirect[]>;
};

type TLandingDraft = {
  _id: string;
  slug?: TNullable<{ current?: TNullable<string> }>;
  parent?: TNullable<{ _ref?: string }>;
  language?: unknown;
};

const nestDescendants = (levels: number): string =>
  levels === 0
    ? '{ "slug": slug.current }'
    : `{ "slug": slug.current, "children": *[_type == $type && parent._ref == ^._id]${nestDescendants(levels - 1)} }`;

const LANDING_PLACEMENT_QUERY = `{
  "published": *[_id == $id][0]${LANDING_PARENT_CHAIN_PROJECTION},
  "parent": *[_id == $parentId][0]${LANDING_PARENT_CHAIN_PROJECTION},
  "descendants": *[_type == $type && parent._ref == $id]${nestDescendants(LANDING_PAGE_MAX_DEPTH - 2)},
  "redirects": *[_type == $redirectType && ${LANGUAGE_FIELD} == $language]{ _id, source, destination }
}`;

const planRedirects = async (
  client: Pick<SanityClient, 'fetch'>,
  draft: TLandingDraft,
  language: string,
): Promise<TMaybeNull<TRedirectPlan>> => {
  const id = getPublishedId(draft._id);

  const placement = await client.fetch<TLandingPlacement>(
    LANDING_PLACEMENT_QUERY,
    {
      id,
      parentId: draft.parent?._ref ?? '',
      type: PAGE_LANDING_TYPE,
      redirectType: REDIRECT_TYPE,
      language,
    },
  );

  const from = toPath(
    flattenLandingParentChain(placement.published).map(({ slug }) => slug),
  );
  const parentSlugs = draft.parent?._ref
    ? flattenLandingParentChain(placement.parent).map(({ slug }) => slug)
    : [];
  const to = toPath([draft.slug?.current, ...parentSlugs]);

  if (!from || !to || (draft.parent?._ref && !hasLength(parentSlugs))) {
    return null;
  }

  const livePaths = descendantPaths(to, placement.descendants);

  return planLandingRedirects(
    { from, to, isPrefix: hasLength(livePaths), livePaths },
    placement.redirects ?? [],
  );
};

export const applyLandingRedirects = async (
  client: Pick<SanityClient, 'fetch' | 'transaction'>,
  draft: TLandingDraft,
): Promise<void> => {
  const language = isString(draft[LANGUAGE_FIELD]) ? draft[LANGUAGE_FIELD] : '';
  const plan = await planRedirects(client, draft, language);

  if (!plan?.create) return;

  const transaction = client.transaction();

  plan.remove.forEach((id) => transaction.delete(id));
  plan.update.forEach(({ _id, destination }) =>
    transaction.patch(_id, (patch) => patch.set({ destination })),
  );
  transaction.create({
    _type: REDIRECT_TYPE,
    [LANGUAGE_FIELD]: language,
    ...plan.create,
    status: REDIRECT_STATUS.PERMANENT,
    isAutomatic: true,
  });

  await transaction.commit();
};

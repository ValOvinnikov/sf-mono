import 'server-only';

import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { readDocumentSlug } from '@platform/utils/document-slug/document-slug';
import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import { REDIRECT_STATUS } from '@shinefold/config/constants';
import {
  descendantPaths,
  LANDING_PARENT_FIELD,
  LANGUAGE_FIELD,
  planLandingRedirects,
  toPath,
} from '@shinefold/config/content-model';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import type { TRedirectWrites } from '@shinefold/db/queries/content-documents';
import {
  hasArrayGotItems,
  hasLength,
  isString,
  isUndefined,
} from '@shinefold/utils/primitives';
import { isDefined, uniqueBy } from 'remeda';

const NO_LANGUAGE = '';

const planLandingRedirectWrite = async (
  tenantId: string,
  landing: TContentDocument,
): Promise<TMaybeUndefined<TRedirectWrites>> => {
  const parentId = readReferenceId(landing[LANDING_PARENT_FIELD]);
  const language = isString(landing[LANGUAGE_FIELD])
    ? landing[LANGUAGE_FIELD]
    : NO_LANGUAGE;
  const { publishedChain, parentChain, descendants, redirects } =
    await queries.contentRules.readLandingPlacement(
      tenantId,
      landing._id,
      parentId,
      language,
    );
  const from = toPath(publishedChain.map(readDocumentSlug));
  const to = toPath([
    readDocumentSlug(landing),
    ...parentChain.map(readDocumentSlug),
  ]);
  if (!from || !to || (parentId && !hasLength(parentChain))) {
    return undefined;
  }

  const livePaths = descendantPaths(to, descendants);
  const { create, update, remove } = planLandingRedirects(
    { from, to, isPrefix: hasLength(livePaths), livePaths },
    redirects,
  );
  if (!create) return undefined;

  const revisionById = new Map(
    redirects.map(({ _id, revision }) => [_id, revision]),
  );
  const atRevision = (id: string) => {
    const revision = revisionById.get(id);

    return isUndefined(revision) ? [] : [{ id, revision }];
  };

  return {
    create: [
      {
        ...create,
        id: crypto.randomUUID(),
        language,
        status: REDIRECT_STATUS.PERMANENT,
        isAutomatic: true,
      },
    ],
    update: update.flatMap(({ _id, destination }) =>
      atRevision(_id).map((redirect) => ({ ...redirect, destination })),
    ),
    remove: remove.flatMap(atRevision),
  };
};

export const planLandingRedirectWrites = async (
  tenantId: string,
  documents: readonly TContentDocument[],
): Promise<TMaybeUndefined<TRedirectWrites>> => {
  const planned = (
    await Promise.all(
      documents
        .filter(({ _type }) => _type === ADDED_PAGE_TYPE)
        .map((landing) => planLandingRedirectWrite(tenantId, landing)),
    )
  ).filter(isDefined);
  if (!hasArrayGotItems(planned)) return undefined;

  const remove = uniqueBy(
    planned.flatMap(({ remove }) => remove),
    ({ id }) => id,
  );
  const removedIds = new Set(remove.map(({ id }) => id));

  return {
    create: planned.flatMap(({ create }) => create),
    update: uniqueBy(
      planned.flatMap(({ update }) => update),
      ({ id }) => id,
    ).filter(({ id }) => !removedIds.has(id)),
    remove,
  };
};

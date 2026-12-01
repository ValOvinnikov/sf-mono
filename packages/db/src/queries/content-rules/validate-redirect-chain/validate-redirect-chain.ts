import {
  CONTENT_LOOKUP_RULE,
  REDIRECT_CHAIN_CASE,
  type TRedirectChainCase,
} from '@shinefold/config/constants';
import {
  REDIRECT_DESTINATION_FIELD,
  REDIRECT_SOURCE_FIELD,
} from '@shinefold/config/content-model/fields';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import {
  reportWhen,
  type TContentRuleProblem,
} from '@shinefold/db/queries/content-rules/content-rule-check';
import {
  isRedirectedBy,
  isSentTo,
  listOtherRedirectsInLanguage,
  toRedirect,
  type TRedirect,
} from '@shinefold/db/queries/content-rules/redirects';

function isLoop(
  { source, destination, isPrefix }: TRedirect,
  other: TRedirect,
): boolean {
  return Boolean(
    source &&
    destination &&
    isRedirectedBy(destination, other) &&
    isSentTo(other, source, isPrefix),
  );
}

function findSourceCase(
  redirect: TRedirect,
  source: string,
  others: readonly TRedirect[],
): TMaybeUndefined<TRedirectChainCase> {
  if (others.some((other) => other.source === source)) {
    return REDIRECT_CHAIN_CASE.DUPLICATE;
  }

  if (others.some((other) => isLoop(redirect, other))) {
    return REDIRECT_CHAIN_CASE.LOOP;
  }

  return others.some((other) => isSentTo(other, source, redirect.isPrefix))
    ? REDIRECT_CHAIN_CASE.SENT_HERE
    : undefined;
}

export async function validateRedirectSourceNotChained(
  tenantId: string,
  document: TContentDocument,
): Promise<TContentRuleProblem[]> {
  const redirect = toRedirect(document);
  const { source, destination } = redirect;

  if (!source) return [];

  const sourceCase = findSourceCase(
    redirect,
    source,
    await listOtherRedirectsInLanguage(tenantId, document),
  );

  if (!sourceCase) return [];

  return [
    {
      path: [REDIRECT_SOURCE_FIELD],
      code: CONTENT_LOOKUP_RULE.REDIRECT_SOURCE_NOT_CHAINED,
      params:
        sourceCase === REDIRECT_CHAIN_CASE.LOOP && destination
          ? { case: sourceCase, source, destination }
          : { case: sourceCase },
    },
  ];
}

export async function validateRedirectDestinationNotChained(
  tenantId: string,
  document: TContentDocument,
): Promise<TContentRuleProblem[]> {
  const redirect = toRedirect(document);
  const { destination } = redirect;

  if (!destination) return [];

  const others = await listOtherRedirectsInLanguage(tenantId, document);

  return reportWhen(
    others.some((other) => isRedirectedBy(destination, other)) &&
      !others.some((other) => isLoop(redirect, other)),
    {
      path: [REDIRECT_DESTINATION_FIELD],
      code: CONTENT_LOOKUP_RULE.REDIRECT_DESTINATION_NOT_CHAINED,
      params: {},
    },
  );
}

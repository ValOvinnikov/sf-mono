import type { TMaybeUndefined } from '@shinefold/config';
import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';
import { isDraftRead } from '@shinefold/service/shared/perspective/is-draft-read/is-draft-read';

import { landingPageQuery } from './query';
import { toLandingPage } from './transformer';
import type { TLandingPageDocument } from './types';

export async function getPageDocument(
  segments: string[],
  tenant: TTenantContentContext,
): Promise<TMaybeUndefined<TLandingPageDocument>> {
  const slug = segments.at(-1);
  if (!slug) return undefined;

  const raw = await runQuery(landingPageQuery, {
    parameters: { slug, path: segments.join('/') },
    tenant,
    ...isr(['page_landing', 'template_landing'], tenant),
  });
  if (!raw) return undefined;

  return toLandingPage(raw, isDraftRead(tenant));
}

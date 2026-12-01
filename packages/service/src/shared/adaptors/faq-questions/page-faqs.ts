import type { TTenantContentContext } from '@shinefold/service/sanity/query/query';
import {
  resolveFaqs,
  type TFaqPageQuestion,
} from '@shinefold/service/shared/transformers/faq/resolve-faqs';
import type { TModule } from '@shinefold/service/shared/transformers/module/to-module';
import { hasLength } from '@shinefold/utils/primitives';

import { getFaqQuestions } from './loader';

export async function getPageFaqs(
  modules: TModule[],
  tenant: TTenantContentContext,
): Promise<TFaqPageQuestion[]> {
  const faqModuleIds = modules
    .filter((module) => module.type === 'module_faq')
    .map((module) => module.id);
  if (!hasLength(faqModuleIds)) return [];

  return resolveFaqs(await getFaqQuestions(faqModuleIds, tenant));
}

import 'server-only';

import {
  type TContentModelContext,
  type TContentPath,
  type TContentProblem,
  validateContentDocument,
} from '@shinefold/config/content-model';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';

import { lookupProblems } from './lookup-problems';
import { gatePlanProblems } from './plan-gate';

export type TPublishCheckScope = {
  tenantId: string;
  documentId: string;
  context: TContentModelContext;
};

export type TPublishCheckedDocument = {
  draft: TContentDocument;
  published: TMaybeUndefined<TContentDocument>;
  prefix?: TContentPath;
};

export const publishProblems = async (
  { tenantId, context }: TPublishCheckScope,
  { draft, published, prefix = [] }: TPublishCheckedDocument,
): Promise<TContentProblem[]> =>
  [
    ...gatePlanProblems(
      validateContentDocument(draft, context),
      draft,
      published,
    ),
    ...(await lookupProblems(tenantId, context, draft)),
  ].map((problem) => ({ ...problem, path: [...prefix, ...problem.path] }));

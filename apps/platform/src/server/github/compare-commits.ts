import {
  GITHUB_CACHE_KEY,
  GITHUB_MAX_PER_PAGE,
} from '@platform/constants/github';
import {
  GITHUB_COMPARE_COMMIT_LIMIT,
  GITHUB_COMPARE_FILE_LIMIT,
} from '@platform/constants/release';
import { okResult } from '@shinefold/utils';
import { z } from 'zod';

import { cacheGitHubResult } from './cache-github-result';
import { fetchGitHubJson, type TGitHubResult } from './fetch-github';
import {
  githubCommitSchema,
  type TComparedCommit,
  type TGitHubCommit,
  toComparedCommit,
} from './github-commit';
import { listNewestCommitsSince } from './list-newest-commits-since';

const compareSchema = z.object({
  ahead_by: z.number(),
  merge_base_commit: z.object({ sha: z.string() }),
  commits: z.array(githubCommitSchema),
  files: z
    .array(z.object({ filename: z.string(), status: z.string() }))
    .default([]),
});

export type TChangedFile = {
  filename: string;
  status: string;
};

export type TCommitComparison = {
  commits: TComparedCommit[];
  totalCommits: number;
  files: TChangedFile[];
  isFileListTruncated: boolean;
};

type TComparePage = z.infer<typeof compareSchema>;

const fetchComparePage = (
  base: string,
  head: string,
  page: number,
): Promise<TGitHubResult<TComparePage>> =>
  fetchGitHubJson(
    `/compare/${encodeURIComponent(base)}...${encodeURIComponent(head)}?per_page=${GITHUB_MAX_PER_PAGE}&page=${page}`,
    (body) => compareSchema.parse(body),
  );

const listNewestComparedCommits = async (
  base: string,
  head: string,
  first: TComparePage,
): Promise<TGitHubResult<TGitHubCommit[]>> => {
  const lastCommitPage = Math.max(
    1,
    Math.ceil(first.ahead_by / GITHUB_MAX_PER_PAGE),
  );
  const newestPages = [lastCommitPage - 1, lastCommitPage];

  const fetched = await Promise.all(
    newestPages
      .filter((page) => page > 1)
      .map(async (page) => ({
        page,
        result: await fetchComparePage(base, head, page),
      })),
  );
  const pages = new Map([[1, first]]);
  for (const { page, result } of fetched) {
    if (!result.ok) return result;
    pages.set(page, result.data);
  }

  return okResult(
    newestPages
      .flatMap((page) => pages.get(page)?.commits ?? [])
      .slice(-GITHUB_MAX_PER_PAGE)
      .reverse(),
  );
};

type TComparisonArgs = [base: string, head: string, baseId: string];

const readComparison = async (
  ...[base, head]: TComparisonArgs
): Promise<TGitHubResult<TCommitComparison>> => {
  const first = await fetchComparePage(base, head, 1);
  if (!first.ok) return first;

  const { ahead_by, merge_base_commit, files } = first.data;
  const newestCommits =
    ahead_by > GITHUB_COMPARE_COMMIT_LIMIT
      ? await listNewestCommitsSince(merge_base_commit.sha, head)
      : await listNewestComparedCommits(base, head, first.data);
  if (!newestCommits.ok) return newestCommits;

  return okResult({
    commits: newestCommits.data.map(toComparedCommit),
    totalCommits: ahead_by,
    files,
    isFileListTruncated: files.length >= GITHUB_COMPARE_FILE_LIMIT,
  });
};

// Bump when TCommitComparison or the page maths changes: stored entries outlive deployments.
const COMPARISON_CACHE_VERSION = 3;

const compareCommitsCached = cacheGitHubResult(readComparison, {
  key: GITHUB_CACHE_KEY.COMPARISON,
  version: COMPARISON_CACHE_VERSION,
});

/** `baseId` keys the cache, so a ref that can be repointed passes the SHA it currently names. */
export const compareCommits = (
  base: string,
  head: string,
  baseId: string = base,
): Promise<TGitHubResult<TCommitComparison>> =>
  compareCommitsCached(base, head, baseId);

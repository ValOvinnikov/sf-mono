import { GITHUB_MAX_PER_PAGE } from '@platform/constants/github';
import { okResult } from '@shinefold/utils';
import { takeWhile } from 'remeda';
import { z } from 'zod';

import { fetchGitHubJson, type TGitHubResult } from './fetch-github';
import { githubCommitSchema, type TGitHubCommit } from './github-commit';

/** Reads `head`'s history rather than a comparison, which lists only its oldest commits past GitHub's compare cap. */
export const listNewestCommitsSince = async (
  baseSha: string,
  head: string,
): Promise<TGitHubResult<TGitHubCommit[]>> => {
  const history = await fetchGitHubJson(
    `/commits?sha=${encodeURIComponent(head)}&per_page=${GITHUB_MAX_PER_PAGE}`,
    (body) => z.array(githubCommitSchema).parse(body),
  );
  if (!history.ok) return history;

  return okResult(takeWhile(history.data, ({ sha }) => sha !== baseSha));
};

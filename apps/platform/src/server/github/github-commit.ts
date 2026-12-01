import { z } from 'zod';

export const githubCommitSchema = z.object({
  sha: z.string(),
  commit: z.object({
    message: z.string(),
    author: z.object({ name: z.string(), date: z.string() }).nullable(),
  }),
});

export type TGitHubCommit = z.infer<typeof githubCommitSchema>;

export type TComparedCommit = {
  sha: string;
  message: string;
  authorName?: string;
  authoredAt?: string;
};

export const toComparedCommit = ({
  sha,
  commit: { message, author },
}: TGitHubCommit): TComparedCommit => ({
  sha,
  message,
  authorName: author?.name,
  authoredAt: author?.date,
});

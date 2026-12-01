import { faker } from '@faker-js/faker';
import {
  GITHUB_FAILURE,
  GITHUB_MAX_PER_PAGE,
} from '@platform/constants/github';
import {
  GITHUB_COMPARE_COMMIT_LIMIT,
  GITHUB_COMPARE_FILE_LIMIT,
} from '@platform/constants/release';
import {
  mockChangedFile,
  mockChangedFiles,
  mockGitHubCommit,
} from '@platform/testing/github/fixtures';
import {
  mockGitHubCompareResponse,
  mockGitHubPage,
  mockGitHubResponse,
  useGitHubFetch,
} from '@platform/testing/github/github-fetch';
import { HTTP_STATUS } from '@shinefold/config';

import { compareCommits } from './compare-commits';

faker.seed(5998);

vi.mock('@platform/utils/env/env');

const MOCK_BASE = faker.system.semver();
const MOCK_HEAD = faker.git.commitSha();
const MOCK_MERGE_BASE = faker.git.commitSha();
const TWO_PAGES_OF_COMMITS = 150;
const MOCK_THOUSANDS_OF_COMMITS = 5000;
const MOCK_PAST_TOTAL_LIMIT_COMMITS = 10_656;
const HISTORY_PATH = `/commits?sha=${MOCK_HEAD}`;

const mockCommits = (count: number) =>
  Array.from({ length: count }, mockGitHubCommit);

describe(compareCommits, () => {
  const github = useGitHubFetch();

  const respondCompare = (
    commits: ReturnType<typeof mockGitHubCommit>[],
    files: ReturnType<typeof mockChangedFiles>,
  ) => {
    github.respond(`/compare/${MOCK_BASE}...${MOCK_HEAD}`, (path) =>
      mockGitHubCompareResponse(path, commits, files, MOCK_MERGE_BASE),
    );
  };

  const respondHistory = (commits: ReturnType<typeof mockGitHubCommit>[]) => {
    github.respond(HISTORY_PATH, (path) =>
      mockGitHubResponse(mockGitHubPage(commits, path)),
    );
  };

  const requestedPaths = () =>
    github.fetchMock.mock.calls.map(([url]) => new URL(String(url)));

  it('lists the commits newest first with the changed files', async () => {
    const commits = [mockGitHubCommit(), mockGitHubCommit()];
    const files = [mockChangedFile(faker.system.filePath())];
    respondCompare(commits, files);

    const result = await compareCommits(MOCK_BASE, MOCK_HEAD);

    expect(result.ok && result.data.totalCommits).toBe(commits.length);
    expect(result.ok && result.data.files).toEqual(files);
    expect(result.ok && result.data.isFileListTruncated).toBe(false);
    expect(result.ok && result.data.commits.map(({ sha }) => sha)).toEqual([
      commits[1]?.sha,
      commits[0]?.sha,
    ]);
  });

  it('returns every changed file of a comparison past one page', async () => {
    const files = mockChangedFiles(TWO_PAGES_OF_COMMITS);
    respondCompare([mockGitHubCommit()], files);

    const result = await compareCommits(MOCK_BASE, MOCK_HEAD);

    expect(result.ok && result.data.files).toEqual(files);
    expect(result.ok && result.data.isFileListTruncated).toBe(false);
  });

  it('flags a file list cut off at GitHub limit as truncated', async () => {
    const files = mockChangedFiles(GITHUB_COMPARE_FILE_LIMIT + 50);
    respondCompare([mockGitHubCommit()], files);

    const result = await compareCommits(MOCK_BASE, MOCK_HEAD);

    expect(result.ok && result.data.files).toEqual(
      files.slice(0, GITHUB_COMPARE_FILE_LIMIT),
    );
    expect(result.ok && result.data.isFileListTruncated).toBe(true);
  });

  it('lists every commit newest first at GitHub compare cap', async () => {
    const commits = mockCommits(GITHUB_COMPARE_COMMIT_LIMIT);
    respondCompare(commits, []);

    const result = await compareCommits(MOCK_BASE, MOCK_HEAD);

    expect(result.ok && result.data.totalCommits).toBe(
      GITHUB_COMPARE_COMMIT_LIMIT,
    );
    expect(result.ok && result.data.commits.map(({ sha }) => sha)).toEqual(
      commits
        .slice(-GITHUB_MAX_PER_PAGE)
        .reverse()
        .map(({ sha }) => sha),
    );
  });

  it('returns no commits and a zero total when head is the base', async () => {
    respondCompare([], []);

    const result = await compareCommits(MOCK_BASE, MOCK_HEAD);

    expect(result.ok && result.data.totalCommits).toBe(0);
    expect(result.ok && result.data.commits).toEqual([]);
  });

  it.each([MOCK_THOUSANDS_OF_COMMITS, MOCK_PAST_TOTAL_LIMIT_COMMITS])(
    'lists the newest commits from main history for %i commits past GitHub compare cap',
    async (total) => {
      const commits = mockCommits(total);
      respondCompare(commits, []);
      respondHistory([...commits].reverse());

      const result = await compareCommits(MOCK_BASE, MOCK_HEAD);

      expect(result.ok && result.data.totalCommits).toBe(total);
      expect(result.ok && result.data.commits.map(({ sha }) => sha)).toEqual(
        commits
          .slice(-GITHUB_MAX_PER_PAGE)
          .reverse()
          .map(({ sha }) => sha),
      );
    },
  );

  it('stops the history at the merge base', async () => {
    const newer = mockCommits(TWO_PAGES_OF_COMMITS - GITHUB_MAX_PER_PAGE);
    const mergeBase = { ...mockGitHubCommit(), sha: MOCK_MERGE_BASE };
    respondCompare(mockCommits(MOCK_THOUSANDS_OF_COMMITS), []);
    respondHistory([...newer, mergeBase, ...mockCommits(GITHUB_MAX_PER_PAGE)]);

    const result = await compareCommits(MOCK_BASE, MOCK_HEAD);

    expect(result.ok && result.data.commits.map(({ sha }) => sha)).toEqual(
      newer.map(({ sha }) => sha),
    );
  });

  it('keeps the cache identifier out of every request', async () => {
    const baseId = faker.git.commitSha();
    respondCompare([mockGitHubCommit()], []);

    await compareCommits(MOCK_BASE, MOCK_HEAD, baseId);

    const urls = requestedPaths().map(String);
    expect(urls).not.toHaveLength(0);
    expect(urls.some((url) => url.includes(baseId))).toBe(false);
  });

  it.each([
    { total: 10, pages: [1] },
    { total: TWO_PAGES_OF_COMMITS, pages: [1, 2] },
    { total: GITHUB_COMPARE_COMMIT_LIMIT, pages: [1, 2, 3] },
  ])(
    'requests compare pages $pages for $total commits and no history',
    async ({ total, pages }) => {
      respondCompare(
        mockCommits(total),
        mockChangedFiles(GITHUB_COMPARE_FILE_LIMIT),
      );

      await compareCommits(MOCK_BASE, MOCK_HEAD);

      expect(
        requestedPaths().map(({ searchParams }) =>
          Number(searchParams.get('page')),
        ),
      ).toEqual(pages);
    },
  );

  it('requests compare page 1 and one history page past GitHub compare cap', async () => {
    const commits = mockCommits(MOCK_PAST_TOTAL_LIMIT_COMMITS);
    respondCompare(commits, []);
    respondHistory([...commits].reverse());

    await compareCommits(MOCK_BASE, MOCK_HEAD);

    expect(
      requestedPaths().map(({ pathname, searchParams }) => [
        pathname.endsWith('/commits'),
        searchParams.get('page'),
      ]),
    ).toEqual([
      [false, String(1)],
      [true, null],
    ]);
  });

  it('flags a thousands-commit comparison at the file limit as truncated', async () => {
    const commits = mockCommits(MOCK_THOUSANDS_OF_COMMITS);
    const files = mockChangedFiles(GITHUB_COMPARE_FILE_LIMIT);
    respondCompare(commits, files);
    respondHistory([...commits].reverse());

    const result = await compareCommits(MOCK_BASE, MOCK_HEAD);

    expect(result.ok && result.data.totalCommits).toBe(
      MOCK_THOUSANDS_OF_COMMITS,
    );
    expect(result.ok && result.data.files).toEqual(files);
    expect(result.ok && result.data.isFileListTruncated).toBe(true);
  });

  it('fails with GITHUB_ERROR when a later page errors', async () => {
    respondCompare(mockCommits(TWO_PAGES_OF_COMMITS), []);
    github.respond(
      `/compare/${MOCK_BASE}...${MOCK_HEAD}?per_page=${GITHUB_MAX_PER_PAGE}&page=2`,
      () => mockGitHubResponse({}, HTTP_STATUS.INTERNAL_SERVER_ERROR),
    );

    expect(await compareCommits(MOCK_BASE, MOCK_HEAD)).toEqual({
      ok: false,
      error: GITHUB_FAILURE.GITHUB_ERROR,
    });
  });

  it('fails with GITHUB_ERROR when the history read errors', async () => {
    respondCompare(mockCommits(MOCK_THOUSANDS_OF_COMMITS), []);
    github.respond(HISTORY_PATH, () =>
      mockGitHubResponse({}, HTTP_STATUS.INTERNAL_SERVER_ERROR),
    );

    expect(await compareCommits(MOCK_BASE, MOCK_HEAD)).toEqual({
      ok: false,
      error: GITHUB_FAILURE.GITHUB_ERROR,
    });
  });
});

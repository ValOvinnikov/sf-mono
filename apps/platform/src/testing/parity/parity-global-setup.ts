import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { PARITY_BOARD_PATH } from '@platform/constants/parity-board';
import { values } from 'remeda';

import { buildParityReport, listBoardParityNames } from './build-parity-report';
import {
  PARITY_REPORT_PATH,
  PARITY_RESULTS_PATH,
  readParityText,
  readRepoFile,
} from './parity-paths';
import type { TParityResult } from './parity-types';

const REPORT_FILE = 'index.html';

const readResults = async () => {
  const files = await readdir(PARITY_RESULTS_PATH);
  return Promise.all(
    files.map(
      async (file) =>
        JSON.parse(
          await readParityText(join(PARITY_RESULTS_PATH, file)),
        ) as TParityResult,
    ),
  );
};

const listUncovered = (results: TParityResult[]) =>
  Promise.all(
    values(PARITY_BOARD_PATH).map(async (board) => {
      const covered = new Set(
        results
          .filter((result) => result.board === board)
          .flatMap(({ elements, outdated }) => [...elements, ...outdated]),
      );
      const named = listBoardParityNames(await readRepoFile(board));
      return {
        board,
        named,
        uncovered: named.filter((name) => !covered.has(name)),
      };
    }),
  );

const writeReport = async () => {
  const results = await readResults();
  await writeFile(
    join(PARITY_REPORT_PATH, REPORT_FILE),
    buildParityReport(results, await listUncovered(results)),
  );
};

export const setup = async () => {
  await rm(PARITY_REPORT_PATH, { recursive: true, force: true });
  await mkdir(PARITY_RESULTS_PATH, { recursive: true });
  return writeReport;
};

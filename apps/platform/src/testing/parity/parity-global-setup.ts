import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { PARITY_BOARD_FILE } from '@platform/constants/parity';
import { values } from 'remeda';

import { buildParityReport, listBoardParityNames } from './build-parity-report';
import {
  PARITY_REPORT_PATH,
  PARITY_RESULTS_PATH,
  readBoardFile,
  readParityText,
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
    values(PARITY_BOARD_FILE).map(async (file) => {
      const covered = new Set(
        results
          .filter(({ board }) => PARITY_BOARD_FILE[board] === file)
          .flatMap(({ elements }) => elements),
      );
      const html = await readBoardFile(file);
      return {
        file,
        names: listBoardParityNames(html).filter((name) => !covered.has(name)),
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

import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import type { BrowserCommand } from 'vitest/node';

import { PARITY_RESULTS_PATH, readBoardFile } from './parity-paths';
import type { TParityResult } from './parity-types';

declare module 'vitest/browser' {
  // eslint-disable-next-line @typescript-eslint/naming-convention -- augments Vitest's own interface name
  interface BrowserCommands {
    readParityBoard: (file: string) => Promise<string>;
    writeParityResult: (result: TParityResult) => Promise<void>;
  }
}

const readParityBoard: BrowserCommand<[string], Promise<string>> = (
  _context,
  file,
) => readBoardFile(file);

const writeParityResult: BrowserCommand<[TParityResult], Promise<void>> = (
  _context,
  result,
) =>
  writeFile(
    join(PARITY_RESULTS_PATH, `${randomUUID()}.json`),
    JSON.stringify(result),
  );

export const parityCommands = { readParityBoard, writeParityResult };

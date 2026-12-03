import { pathToFileURL } from 'node:url';

import { faker } from '@faker-js/faker';

import { isDirectRun } from './is-direct-run';

faker.seed(8540);

const MOCK_ENTRY = `/${faker.system.directoryPath()}/${faker.system.fileName()}`;
const MOCK_OTHER_ENTRY = `/${faker.system.directoryPath()}/${faker.system.fileName()}`;

describe(isDirectRun, () => {
  let argv: string[];

  beforeEach(() => {
    argv = process.argv;
  });

  afterEach(() => {
    process.argv = argv;
  });

  it.each([
    ['the script node was started with', [process.execPath, MOCK_ENTRY], true],
    [
      'a module that script imported',
      [process.execPath, MOCK_OTHER_ENTRY],
      false,
    ],
    ['a process with no script', [process.execPath], false],
  ])('tells whether a module is %s', (_scenario, startArgs, isDirect) => {
    process.argv = startArgs;

    expect(isDirectRun(pathToFileURL(MOCK_ENTRY).href)).toBe(isDirect);
  });
});

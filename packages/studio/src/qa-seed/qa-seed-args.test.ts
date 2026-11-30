import { faker } from '@faker-js/faker';
import { QA_FIXTURE, QA_SEED_DATASET } from '@shinefold/config/constants';

import { parseQaSeedArgs } from './qa-seed-args';

faker.seed(8292);

const MOCK_PROJECT_ID = faker.string.alphanumeric(8);

const MOCK_SEED_ARGV = [
  `--fixture=${QA_FIXTURE.DOCS}`,
  `--project-id=${MOCK_PROJECT_ID}`,
  `--dataset=${QA_SEED_DATASET}`,
];

describe(parseQaSeedArgs, () => {
  it('reads the fixture, project and dataset', () => {
    expect(parseQaSeedArgs(MOCK_SEED_ARGV)).toEqual({
      fixture: QA_FIXTURE.DOCS,
      projectId: MOCK_PROJECT_ID,
      dataset: QA_SEED_DATASET,
    });
  });

  it('refuses a fixture that does not exist', () => {
    expect(() =>
      parseQaSeedArgs([
        `--fixture=${MOCK_PROJECT_ID}`,
        ...MOCK_SEED_ARGV.slice(1),
      ]),
    ).toThrow(/--fixture must be one of/);
  });

  it('refuses a run without a dataset', () => {
    expect(() => parseQaSeedArgs(MOCK_SEED_ARGV.slice(0, 2))).toThrow(
      /--project-id and --dataset are both required/,
    );
  });
});

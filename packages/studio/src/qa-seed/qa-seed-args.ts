import { parseArgs } from 'node:util';

import { QA_FIXTURE, type TQaFixture } from '@shinefold/config/constants';

export type TQaSeedArgs = {
  fixture: TQaFixture;
  projectId: string;
  dataset: string;
};

const QA_FIXTURES: string[] = Object.values(QA_FIXTURE);

const isQaFixture = (value: string): value is TQaFixture =>
  QA_FIXTURES.includes(value);

export const parseQaSeedArgs = (argv: string[]): TQaSeedArgs => {
  const { values } = parseArgs({
    args: argv,
    options: {
      fixture: { type: 'string' },
      'project-id': { type: 'string' },
      dataset: { type: 'string' },
    },
  });
  const { fixture, dataset } = values;
  const projectId = values['project-id'];

  if (!fixture || !isQaFixture(fixture)) {
    throw new Error(`--fixture must be one of ${QA_FIXTURES.join(', ')}.`);
  }
  if (!projectId || !dataset) {
    throw new Error('--project-id and --dataset are both required.');
  }

  return { fixture, projectId, dataset };
};

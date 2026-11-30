import { parseArgs } from 'node:util';

import {
  isQaFixture,
  QA_FIXTURE,
  type TQaFixture,
} from '@shinefold/config/constants';

export type TQaSeedArgs = {
  fixture: TQaFixture;
  projectId: string;
  dataset: string;
};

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
    throw new Error(
      `--fixture must be one of ${Object.values(QA_FIXTURE).join(', ')}.`,
    );
  }
  if (!projectId || !dataset) {
    throw new Error('--project-id and --dataset are both required.');
  }

  return { fixture, projectId, dataset };
};

import { fileURLToPath } from 'node:url';

import {
  blogPackageAlias,
  createParityProject,
  createVitestConfig,
} from '@shinefold/vitest-config/preset';
import { playwright } from '@vitest/browser-playwright';
import { mergeConfig } from 'vitest/config';

import { parityCommands } from './src/testing/parity/parity-commands';

const alias = [
  {
    find: /^@platform\//,
    replacement: `${fileURLToPath(new URL('./src', import.meta.url))}/`,
  },
  blogPackageAlias('db', import.meta.url),
  blogPackageAlias('auth', import.meta.url),
  blogPackageAlias('insight', import.meta.url),
  blogPackageAlias('config', import.meta.url),
  blogPackageAlias('ui', import.meta.url),
  blogPackageAlias('studio', import.meta.url),
  blogPackageAlias('utils', import.meta.url),
  blogPackageAlias('email', import.meta.url),
];

export default mergeConfig(createVitestConfig({ resolve: { alias } }), {
  test: {
    projects: [
      createParityProject({
        alias: [
          ...alias,
          {
            find: /^next\/image$/,
            replacement: fileURLToPath(
              new URL('./src/testing/parity/next-image.ts', import.meta.url),
            ),
          },
        ],
        setupFiles: ['./src/testing/parity/parity-setup.ts'],
        globalSetup: ['./src/testing/parity/parity-global-setup.ts'],
        browser: {
          commands: parityCommands,
          provider: playwright(),
          instances: [{ browser: 'chromium' }],
          screenshotDirectory: '.vitest/parity-screenshots',
        },
      }),
    ],
  },
});

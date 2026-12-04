import { spawnSync } from 'node:child_process';

// Turbo forwards vitest's `--changed <sha>` to every test script on a pull request; node's runner has no such flag.
const { status } = spawnSync(process.execPath, ['--test'], {
  stdio: 'inherit',
});
process.exit(status ?? 1);

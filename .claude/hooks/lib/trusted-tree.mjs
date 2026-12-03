// Prints the real path of the checkout in argv[2] when it is CLAUDE_PROJECT_DIR or one of its .claude/worktrees/<name> checkouts, and exits 1 otherwise, so a hook never runs a script the project does not own.
import { realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';

const realPath = (path) => {
  try {
    return path ? realpathSync(path) : undefined;
  } catch {
    return undefined;
  }
};

const root = realPath(process.env.CLAUDE_PROJECT_DIR);
const candidate = realPath(process.argv[2]);
const isTrusted =
  root !== undefined &&
  candidate !== undefined &&
  (candidate === root ||
    dirname(candidate) === join(root, '.claude', 'worktrees'));

if (!isTrusted) {
  process.exit(1);
}
process.stdout.write(candidate);

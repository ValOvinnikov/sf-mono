import {
  formatSkinCss,
  formatStorybookSkinCss,
  SKIN_CSS_REPO_PATH,
  STORYBOOK_SKIN_CSS_REPO_PATH,
} from '@shinefold/config/theme/skin-css';

import { writeRepoFile } from './repo-file';

writeRepoFile(SKIN_CSS_REPO_PATH, formatSkinCss());
writeRepoFile(STORYBOOK_SKIN_CSS_REPO_PATH, formatStorybookSkinCss());

import type { Page } from '@playwright/test';

import { openMoreSection, tEditor } from './content-editor';

export const openLinks = (page: Page) =>
  openMoreSection(page, tEditor('sections.links.name'));

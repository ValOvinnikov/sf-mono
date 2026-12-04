import type { Page } from '@playwright/test';

import { expandDisclosure } from './settings-form';

const LOOK_ROW_HEADING_LEVEL = 3;

export const openLookRow = (page: Page, rowTitle: string) =>
  expandDisclosure(page, LOOK_ROW_HEADING_LEVEL, rowTitle);

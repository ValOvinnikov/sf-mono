import { PREVIEW_DEVICE } from '@platform/constants/preview';
import { renderTopicsListScreen } from '@platform/testing/content-editor/render-topics-list-screen';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { page } from 'vitest/browser';

import { ContentListView } from './content-list-view';

const tEditor = makeEnTranslator('contentEditor');

describe(`<${ContentListView.name}/> in a browser`, () => {
  it.each([PREVIEW_DEVICE.DESKTOP, PREVIEW_DEVICE.PHONE])(
    'lays out the Topics list at the %s width',
    async (device) => {
      await renderTopicsListScreen(device);

      const heading = page.getByRole('heading', {
        level: 1,
        name: tEditor('sections.topics.name'),
      });
      await expect.element(heading).toBeVisible();
      await page.screenshot();
    },
  );
});

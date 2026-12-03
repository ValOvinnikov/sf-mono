import { PARITY_ROOT_ATTRIBUTE } from '@platform/constants/parity';
import {
  PREVIEW_DEVICE_HEIGHT,
  PREVIEW_DEVICE_WIDTH,
  type TPreviewDevice,
} from '@platform/constants/preview';
import { AppProviders } from '@platform/testing/custom-render';
import { contentColumnClasses } from '@platform/utils/content-column-classes/content-column-classes';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { page } from 'vitest/browser';

const parityRootProps = { [PARITY_ROOT_ATTRIBUTE]: '' };

export const renderScreen = async (ui: ReactNode, device: TPreviewDevice) => {
  await page.viewport(
    PREVIEW_DEVICE_WIDTH[device],
    PREVIEW_DEVICE_HEIGHT[device],
  );
  const result = render(
    <AppProviders>
      <main className={contentColumnClasses()} {...parityRootProps}>
        {ui}
      </main>
    </AppProviders>,
  );
  await document.fonts.ready;
  return result;
};

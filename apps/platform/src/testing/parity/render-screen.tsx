import {
  PREVIEW_DEVICE_HEIGHT,
  PREVIEW_DEVICE_WIDTH,
  type TPreviewDevice,
} from '@platform/constants/preview';
import { AppProviders } from '@platform/testing/custom-render';
import { render } from '@testing-library/react';
import type { IntlError } from 'next-intl';
import type { ReactNode } from 'react';
import { page } from 'vitest/browser';

const throwIntlError = (error: IntlError) => {
  throw error;
};

export const renderScreen = async (ui: ReactNode, device: TPreviewDevice) => {
  await page.viewport(
    PREVIEW_DEVICE_WIDTH[device],
    PREVIEW_DEVICE_HEIGHT[device],
  );
  const result = render(
    <AppProviders onIntlError={throwIntlError}>{ui}</AppProviders>,
  );
  await document.fonts.ready;
  return result;
};

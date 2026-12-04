import {
  ContentLanguageProvider,
  type TContentLanguageState,
} from '@platform/context/content-language-provider';
import { renderWithIntl } from '@platform/testing/custom-render';
import type { ReactNode } from 'react';

import { mockContentLanguageState } from './content-language-fixtures';

export const renderInContentLanguage = (
  ui: ReactNode,
  state: TContentLanguageState = mockContentLanguageState(),
) =>
  renderWithIntl(
    <ContentLanguageProvider value={state}>{ui}</ContentLanguageProvider>,
  );

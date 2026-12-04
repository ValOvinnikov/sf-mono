import { ContentViewerProvider } from '@platform/context/content-viewer-provider';
import { renderWithIntl } from '@platform/testing/custom-render';
import { mockEditorViewer } from '@platform/testing/memberships/fixtures';
import type { TContentViewer } from '@platform/utils/content-permissions/content-permissions';
import type { ReactNode } from 'react';

export const renderAsViewer = (
  ui: ReactNode,
  viewer: TContentViewer = mockEditorViewer(),
) =>
  renderWithIntl(
    <ContentViewerProvider value={viewer}>{ui}</ContentViewerProvider>,
  );

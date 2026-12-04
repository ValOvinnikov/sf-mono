import { ContentViewerProvider } from '@platform/context/content-viewer-provider';
import { renderWithIntl } from '@platform/testing/custom-render';
import {
  mockMembership,
  mockViewer,
} from '@platform/testing/memberships/fixtures';
import type { TContentViewer } from '@platform/utils/content-permissions/content-permissions';
import { MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import type { ReactNode } from 'react';

export const MOCK_EDITOR_VIEWER = mockViewer({
  membership: mockMembership({ role: MEMBERSHIP_ROLE.EDITOR }),
});

export const renderAsViewer = (
  ui: ReactNode,
  viewer: TContentViewer = MOCK_EDITOR_VIEWER,
) =>
  renderWithIntl(
    <ContentViewerProvider value={viewer}>{ui}</ContentViewerProvider>,
  );

'use client';

import {
  ARCHIVED_REFUSED_ACTIONS,
  type TContentAction,
} from '@platform/constants/content-permissions';
import {
  canTakeContentAction,
  type TContentViewer,
  viewOnlySectionOf,
} from '@platform/utils/content-permissions/content-permissions';
import type { IWithChildren } from '@shinefold/config/react';
import { createContext, useContext } from 'react';

type TContentViewerContext = TContentViewer & { isArchived?: boolean };

// The server refuses what the viewer may not do, so a screen without a provider shows every control rather than none.
const ContentViewerContext = createContext<TContentViewerContext>({
  canManage: true,
});

type TContentViewerProviderProps = IWithChildren & {
  value: TContentViewerContext;
};

export const ContentViewerProvider = ({
  value,
  children,
}: TContentViewerProviderProps) => (
  <ContentViewerContext value={value}>{children}</ContentViewerContext>
);

export const useCanTakeContentAction = () => {
  const { isArchived = false, ...viewer } = useContext(ContentViewerContext);

  return (type: string, action: TContentAction) =>
    !(isArchived && ARCHIVED_REFUSED_ACTIONS.includes(action)) &&
    canTakeContentAction(viewer, type, action);
};

export const useCanManage = () => useContext(ContentViewerContext).canManage;

export const useViewOnlySection = (type: string) =>
  viewOnlySectionOf(useContext(ContentViewerContext), type);

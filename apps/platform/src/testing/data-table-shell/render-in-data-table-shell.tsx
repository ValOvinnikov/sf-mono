import { DataTableShellLoadingProvider } from '@platform/components/shared/data-table-shell/components/loading-provider/data-table-shell-loading-provider';
import {
  AppProviders,
  render,
  type RenderResult,
} from '@platform/testing/custom-render';
import type { IWithChildren } from '@shinefold/config/react';
import { createElement, type ComponentType } from 'react';

const DataTableShellProviders = ({ children }: IWithChildren) => (
  <AppProviders>
    <DataTableShellLoadingProvider>{children}</DataTableShellLoadingProvider>
  </AppProviders>
);

export const customRenderInDataTableShell = <P extends object>(
  Component: ComponentType<P>,
  defaultProps: NoInfer<P>,
) => {
  return (overrides?: Partial<P>): RenderResult =>
    render(createElement(Component, { ...defaultProps, ...overrides }), {
      wrapper: DataTableShellProviders,
    });
};

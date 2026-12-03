import type { CSSProperties } from 'react';

export const pageTreeDepthStyle = (depth: number) =>
  ({ '--page-tree-depth': depth }) as CSSProperties;

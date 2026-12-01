import type { BlockDecoratorProps } from 'sanity';

export const HighlightedText = ({ children }: BlockDecoratorProps) => (
  <span style={{ color: 'var(--card-accent-fg-color)' }}>{children}</span>
);

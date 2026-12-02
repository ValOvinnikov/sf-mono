export const withScopedTags = (tags: string[], scope: string): string[] => [
  ...tags,
  ...tags.map((tag) => `t:${scope}:${tag}`),
];

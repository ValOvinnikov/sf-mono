export type TSuggestionTerm = { id: string; title: string };

export const toTermIds = (terms: readonly TSuggestionTerm[]): string[] =>
  terms.map(({ id }) => id);

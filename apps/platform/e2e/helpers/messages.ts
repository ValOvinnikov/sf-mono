import messages from '@platform/i18n/messages/en.json' with { type: 'json' };

export { messages };

export const fillMessage = (
  template: string,
  values: Record<string, string>,
): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);

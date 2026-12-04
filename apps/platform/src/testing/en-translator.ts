// eslint-disable-next-line shinefold-touched/prefer-shared-constant -- an import attribute must be a literal
import messages from '@platform/i18n/messages/en.json' with { type: 'json' };
import type { TLooseTranslator } from '@platform/utils/loose-translator/loose-translator';
import { LOCALE_ISO_CODES } from '@shinefold/config';
import { createTranslator } from 'next-intl';

type TEnTranslator = TLooseTranslator & {
  markup: (
    key: string,
    values: Record<string, string | number | ((chunks: string) => string)>,
  ) => string;
};

const createLooseTranslator = createTranslator as unknown as (config: {
  locale: string;
  messages: typeof messages;
  namespace?: string;
}) => TEnTranslator;

export const makeEnTranslator = (namespace?: string): TEnTranslator =>
  createLooseTranslator({ locale: LOCALE_ISO_CODES.EN, messages, namespace });

export const makeEnMarkupLine = (namespace: keyof typeof messages) => {
  const t = makeEnTranslator(namespace);

  return (key: string, values: Record<string, string | number> = {}) =>
    t.markup(key, { ...values, strong: (chunks: string) => chunks });
};

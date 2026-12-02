import {
  field,
  rule,
  type TFieldOptionsByKind,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_LOOKUP_RULE,
  type FIELD_KIND,
  RULE_LEVEL,
  TRANSLATED_PAGES,
} from '@shinefold/config/constants';

type TLinkReferenceFieldOptions = { name?: string; isRequired?: boolean };

export const linkReferenceField = ({
  name = 'link',
  isRequired = false,
}: TLinkReferenceFieldOptions = {}) =>
  field.reference(name, {
    to: ['link'],
    rules: isRequired ? [rule.required()] : [],
  });

export const TEMPLATE_FIELD = 'template';

type TTemplateFieldOptions = { type: string; isRequired?: boolean };

export const templateField = ({
  type,
  isRequired = true,
}: TTemplateFieldOptions) =>
  field.reference(TEMPLATE_FIELD, {
    to: [type],
    isCopiedToTranslation: false,
    rules: [
      ...(isRequired ? [rule.required()] : []),
      rule.lookup(CONTENT_LOOKUP_RULE.TEMPLATE_MATCHES_DEFAULT_LANGUAGE, {
        level: RULE_LEVEL.WARNING,
      }),
    ],
  });

type TPageReferenceOptions = Omit<
  TFieldOptionsByKind[typeof FIELD_KIND.REFERENCE],
  'to'
>;

const TRANSLATED_PAGE_TYPES = TRANSLATED_PAGES.map(({ type }) => type);

export const translatedPageReference = () =>
  field.reference({ to: TRANSLATED_PAGE_TYPES });

export const translatedPageReferenceField = (
  name: string,
  options: TPageReferenceOptions = {},
) => field.reference(name, { to: TRANSLATED_PAGE_TYPES, ...options });

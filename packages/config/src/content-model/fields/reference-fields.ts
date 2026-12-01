import { field, rule } from '@shinefold/config/content-model/format';

import { CONTENT_LOOKUP_RULE, RULE_LEVEL } from '@shinefold/config/constants';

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

export const templateField = ({ type }: { type: string }) =>
  field.reference(TEMPLATE_FIELD, {
    to: [type],
    isCopiedToTranslation: false,
    rules: [
      rule.required(),
      rule.lookup(CONTENT_LOOKUP_RULE.TEMPLATE_MATCHES_DEFAULT_LANGUAGE, {
        level: RULE_LEVEL.WARNING,
      }),
    ],
  });

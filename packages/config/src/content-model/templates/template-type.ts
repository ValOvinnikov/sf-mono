import {
  heroField,
  TITLE_FIELD,
  titleField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  type TTypeRule,
} from '@shinefold/config/content-model/format';

import { CONTENT_TYPE_KIND, DOCUMENT_KIND } from '@shinefold/config/constants';

import {
  TEMPLATE_SECTIONS,
  templateModulesField,
  type TTemplateType,
} from './template-sections';

export const templateType = (
  name: TTemplateType,
  rules: readonly TTypeRule[] = [],
) =>
  contentType({
    name,
    kind: CONTENT_TYPE_KIND.DOCUMENT,
    documentKind: DOCUMENT_KIND.SHARED,
    rules,
    preview: { title: TITLE_FIELD },
    fields: [
      titleField(),
      heroField({ allow: TEMPLATE_SECTIONS[name].heroes }),
      templateModulesField(name),
    ],
  });

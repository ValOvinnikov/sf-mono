import {
  heroField,
  modulesField,
  TITLE_FIELD,
  titleField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  type TLookupRule,
} from '@shinefold/config/content-model/format';

import { CONTENT_TYPE_KIND, DOCUMENT_KIND } from '@shinefold/config/constants';

type TTemplateTypeOptions = {
  name: string;
  heroes: readonly string[];
  modules: readonly string[];
  once?: readonly string[];
  rules?: readonly TLookupRule[];
};

export const templateType = ({
  name,
  heroes,
  modules,
  once,
  rules = [],
}: TTemplateTypeOptions) =>
  contentType({
    name,
    kind: CONTENT_TYPE_KIND.DOCUMENT,
    documentKind: DOCUMENT_KIND.SHARED,
    rules,
    preview: { title: TITLE_FIELD },
    fields: [
      titleField(),
      heroField({ allow: heroes }),
      modulesField({ extend: modules, once }),
    ],
  });

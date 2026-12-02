import {
  field,
  rule,
  type TFieldScope,
} from '@shinefold/config/content-model/format';
import { isPlainObject } from '@shinefold/utils/primitives';

import {
  CONTENT_RULE,
  REFERENCE_FILTER,
  RULE_LEVEL,
} from '@shinefold/config/constants';

export const MODULES_FIELD = 'modules';

const DEFAULT_MODULES = ['module_cta', 'module_newsletter'];

const typeOf = (member: unknown): unknown =>
  isPlainObject(member) ? member['_type'] : undefined;

export const isModuleTypeOnceOnPage = ({
  document,
  value,
}: TFieldScope): boolean => {
  const modules = document[MODULES_FIELD];
  const type = typeOf(value);

  return (
    !Array.isArray(modules) ||
    modules.filter((module) => typeOf(module) === type).length <= 1
  );
};

const moduleMember = (type: string, isOncePerPage: boolean) =>
  field.reference(type, {
    to: [type],
    filter: REFERENCE_FILTER.ENTITLED_MODULE,
    rules: isOncePerPage
      ? [rule.local(CONTENT_RULE.MODULE_ONCE_PER_PAGE, isModuleTypeOnceOnPage)]
      : [],
  });

type TModulesFieldOptions = {
  extend?: readonly string[];
  once?: readonly string[];
};

export const modulesField = ({
  extend = [],
  once = [],
}: TModulesFieldOptions = {}) =>
  field.array(MODULES_FIELD, {
    of: [...DEFAULT_MODULES, ...extend].map((type) =>
      moduleMember(type, once.includes(type)),
    ),
    rules: [
      rule.unique(),
      rule.named(CONTENT_RULE.MODULES_ENTITLED, undefined, {
        level: RULE_LEVEL.WARNING,
      }),
    ],
  });

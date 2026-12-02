import {
  CONTENT_RULE,
  RULE_LEVEL,
  type TContentLookupRule,
  type TContentRule,
  type TRuleLevel,
} from '@shinefold/config/constants';

import type { TFieldScope } from './content-model-context';

export const BUILT_IN_CONTENT_RULES = [
  CONTENT_RULE.REQUIRED,
  CONTENT_RULE.MIN,
  CONTENT_RULE.MAX,
  CONTENT_RULE.MAX_LENGTH,
  CONTENT_RULE.UNIQUE,
  CONTENT_RULE.INTEGER,
  CONTENT_RULE.PRECISION,
  CONTENT_RULE.URI,
] as const satisfies readonly TContentRule[];

export type TBuiltInContentRule = (typeof BUILT_IN_CONTENT_RULES)[number];

type TLocalOnlyContentRule =
  | typeof CONTENT_RULE.CTA_ACTION_VARIANT_UNIQUE
  | typeof CONTENT_RULE.CTA_PRIMARY_ACTION_FIRST
  | typeof CONTENT_RULE.HERO_IMAGE_REQUIRED
  | typeof CONTENT_RULE.HERO_PINNED_POST_REQUIRED
  | typeof CONTENT_RULE.MODULE_ONCE_PER_PAGE
  | typeof CONTENT_RULE.HEADING_BLOCK_REQUIRED
  | typeof CONTENT_RULE.TIMELINE_ITEM_BODY_LENGTH
  | typeof CONTENT_RULE.FEATURE_VISUAL_REQUIRED
  | typeof CONTENT_RULE.LINK_LABEL_REQUIRED
  | typeof CONTENT_RULE.LINK_INTERNAL_PAGE_REQUIRED
  | typeof CONTENT_RULE.REDIRECT_SOURCE_NOT_HOME
  | typeof CONTENT_RULE.REDIRECT_SITE_PATH
  | typeof CONTENT_RULE.REDIRECT_DESTINATION_DIFFERS
  | typeof CONTENT_RULE.CTA_IMAGE_REQUIRED
  | typeof CONTENT_RULE.CTA_BAND_TONE_CONTRASTS
  | typeof CONTENT_RULE.POST_CAROUSEL_FILLS_ROW
  | typeof CONTENT_RULE.PINNED_POSTS_REQUIRED
  | typeof CONTENT_RULE.FEATURED_POST_LIMIT_REQUIRED;

type TCustomContentRule = Exclude<
  TContentRule,
  TBuiltInContentRule | typeof CONTENT_RULE.MEMBER_TYPE_DECLARED
>;

export type TNamedContentRule = Exclude<
  TCustomContentRule,
  TLocalOnlyContentRule
>;

type TContentRuleParam = string | number | boolean | readonly string[];

export type TContentRuleParams = Readonly<Record<string, TContentRuleParam>>;

type TRuleOptions = { level?: TRuleLevel };

type TLeveled = { level: TRuleLevel };

export type TBuiltInRule = TLeveled &
  (
    | {
        code:
          | typeof CONTENT_RULE.REQUIRED
          | typeof CONTENT_RULE.UNIQUE
          | typeof CONTENT_RULE.INTEGER
          | typeof CONTENT_RULE.URI;
      }
    | {
        code:
          | typeof CONTENT_RULE.MIN
          | typeof CONTENT_RULE.MAX
          | typeof CONTENT_RULE.MAX_LENGTH
          | typeof CONTENT_RULE.PRECISION;
        limit: number;
      }
  );

export type TNamedRule = TLeveled & {
  code: TNamedContentRule;
  params?: TContentRuleParams;
};

export type TLocalRule = TLeveled & {
  code: TCustomContentRule;
  isValid: (scope: TFieldScope) => boolean;
};

export type TLookupRule = TLeveled & { lookup: TContentLookupRule };

export type TContentRuleDescription =
  TBuiltInRule | TNamedRule | TLocalRule | TLookupRule;

const toLevel = (options?: TRuleOptions): TLeveled => ({
  level: options?.level ?? RULE_LEVEL.ERROR,
});

const flagged =
  (
    code: Exclude<TBuiltInRule, { limit: number }>['code'],
  ): ((options?: TRuleOptions) => TBuiltInRule) =>
  (options) => ({ code, ...toLevel(options) });

const limited =
  (
    code: Extract<TBuiltInRule, { limit: number }>['code'],
  ): ((limit: number, options?: TRuleOptions) => TBuiltInRule) =>
  (limit, options) => ({ code, limit, ...toLevel(options) });

export const rule = {
  required: flagged(CONTENT_RULE.REQUIRED),
  unique: flagged(CONTENT_RULE.UNIQUE),
  integer: flagged(CONTENT_RULE.INTEGER),
  uri: flagged(CONTENT_RULE.URI),
  min: limited(CONTENT_RULE.MIN),
  max: limited(CONTENT_RULE.MAX),
  maxLength: limited(CONTENT_RULE.MAX_LENGTH),
  precision: limited(CONTENT_RULE.PRECISION),
  named: (
    code: TNamedContentRule,
    params?: TNamedRule['params'],
    options?: TRuleOptions,
  ): TNamedRule => ({ code, params, ...toLevel(options) }),
  local: (
    code: TCustomContentRule,
    isValid: TLocalRule['isValid'],
    options?: TRuleOptions,
  ): TLocalRule => ({ code, isValid, ...toLevel(options) }),
  lookup: (
    lookup: TContentLookupRule,
    options?: TRuleOptions,
  ): TLookupRule => ({
    lookup,
    ...toLevel(options),
  }),
};

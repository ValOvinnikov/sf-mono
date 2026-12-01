import type {
  TCapability,
  TLocaleIsoCode,
  TModulePack,
} from '@shinefold/config/constants';

export type TContentModelContext = {
  defaultLanguage: TLocaleIsoCode;
  liveLanguages: readonly TLocaleIsoCode[];
  entitledModulePacks: readonly TModulePack[];
  enabledCapabilities: readonly TCapability[];
  canLinkPlatformPlans: boolean;
};

export type TContentValue = Readonly<Record<string, unknown>>;

export type TFieldScope = {
  document: TContentValue;
  parent: TContentValue;
  value: unknown;
  context: TContentModelContext;
};

export type TFieldCondition = true | ((scope: TFieldScope) => boolean);

export type TFieldDefault<TValue> =
  TValue | ((context: TContentModelContext) => TValue);

import { documentContentTypes } from '@shinefold/config/content-model/documents/registry';
import type { TContentType } from '@shinefold/config/content-model/format';
import { conversionModuleContentTypes } from '@shinefold/config/content-model/modules/conversion/registry';
import { explainerModuleContentTypes } from '@shinefold/config/content-model/modules/explainers/registry';
import { heroModuleContentTypes } from '@shinefold/config/content-model/modules/heroes/registry';
import { postModuleContentTypes } from '@shinefold/config/content-model/modules/posts/registry';
import { proofModuleContentTypes } from '@shinefold/config/content-model/modules/proof/registry';
import { objectContentTypes } from '@shinefold/config/content-model/objects/registry';
import { pageContentTypes } from '@shinefold/config/content-model/pages/registry';
import { richTextContentTypes } from '@shinefold/config/content-model/rich-text/registry';
import { systemContentTypes } from '@shinefold/config/content-model/system/registry';
import { templateContentTypes } from '@shinefold/config/content-model/templates/registry';

import {
  getModuleCapability,
  getModulePack,
  type TCapability,
  type TModulePack,
} from '@shinefold/config/constants';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';

type TModuleGate = {
  pack: TMaybeNull<TModulePack>;
  capability: TMaybeUndefined<TCapability>;
};

export const contentTypes: readonly TContentType[] = [
  ...objectContentTypes,
  ...richTextContentTypes,
  ...pageContentTypes,
  ...templateContentTypes,
  ...heroModuleContentTypes,
  ...explainerModuleContentTypes,
  ...proofModuleContentTypes,
  ...conversionModuleContentTypes,
  ...postModuleContentTypes,
  ...documentContentTypes,
  ...systemContentTypes,
];

export const findContentType = (name: string): TMaybeUndefined<TContentType> =>
  contentTypes.find((type) => type.name === name);

export const getModuleGate = (name: string): TModuleGate => ({
  pack: getModulePack(name),
  capability: getModuleCapability(name),
});

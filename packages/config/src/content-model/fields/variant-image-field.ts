import {
  rule,
  type TFieldScope,
  type TLocalRule,
} from '@shinefold/config/content-model/format';
import { isPlainObject } from '@shinefold/utils/primitives';

import { localizedImageField } from './image-fields';
import { VARIANT_FIELD } from './variant-field';

type TVariantImageFieldOptions = {
  code: TLocalRule['code'];
  variantsNeedingImage: readonly string[];
};

export const isImageSetForVariants =
  (variantsNeedingImage: readonly unknown[]) =>
  ({ parent, value }: TFieldScope): boolean =>
    (isPlainObject(value) && Boolean(value['asset'])) ||
    !variantsNeedingImage.includes(parent[VARIANT_FIELD]);

export const variantImageField = ({
  code,
  variantsNeedingImage,
}: TVariantImageFieldOptions) =>
  localizedImageField({
    rules: [rule.local(code, isImageSetForVariants(variantsNeedingImage))],
  });

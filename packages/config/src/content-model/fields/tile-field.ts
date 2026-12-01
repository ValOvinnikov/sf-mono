import {
  field,
  type TFieldBase,
  type TOptionConst,
} from '@shinefold/config/content-model/format';

import { FIELD_DISPLAY } from '@shinefold/config/constants';
import type { TValueOf } from '@shinefold/config/utils';

export type TChoiceFieldOptions<TOptions extends TOptionConst> = TFieldBase<
  TValueOf<TOptions>
>;

export const tileField = <const TOptions extends TOptionConst>(
  name: string,
  options: TOptions,
  choice: TChoiceFieldOptions<TOptions> = {},
) => field.string(name, { ...choice, options, display: FIELD_DISPLAY.TILES });

export const dropdownField = <const TOptions extends TOptionConst>(
  name: string,
  options: TOptions,
  choice: TChoiceFieldOptions<TOptions> = {},
) =>
  field.string(name, { ...choice, options, display: FIELD_DISPLAY.DROPDOWN });

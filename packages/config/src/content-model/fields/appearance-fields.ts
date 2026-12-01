import type {
  TFieldset,
  TNamedField,
} from '@shinefold/config/content-model/format';

import { FIELD_GROUP, type TFieldGroup } from '@shinefold/config/constants';

import {
  alignmentFields,
  type TAlignmentFieldsOptions,
} from './alignment-fields';
import { brandVariantField } from './brand-variant-field';
import { CARDS_FIELDSET, cardsFieldsetFields } from './card-fields';
import {
  displayModeField,
  isCarouselMode,
  type TDisplayModeFieldOptions,
} from './display-mode-field';
import { wideLayoutField } from './layout-fields';

type TModuleAppearanceOptions = {
  content: readonly TNamedField[];
  appearance: readonly TNamedField[];
  fieldsets?: readonly TFieldset[];
};

type TCardModuleAppearanceOptions = Omit<
  TModuleAppearanceOptions,
  'appearance'
> & {
  beforeDisplayMode?: readonly TNamedField[];
  displayMode?: boolean | TDisplayModeFieldOptions;
  headingAlignment?: TAlignmentFieldsOptions;
  afterHeadingAlignment?: readonly TNamedField[];
  layout?: TNamedField;
  hasColumns?: boolean;
};

const inGroup =
  (group: TFieldGroup) =>
  (groupedField: TNamedField): TNamedField => ({ ...groupedField, group });

export const moduleAppearance = ({
  content,
  appearance,
  fieldsets = [],
}: TModuleAppearanceOptions) => ({
  fieldsets,
  groups: [FIELD_GROUP.CONTENT, FIELD_GROUP.APPEARANCE],
  fields: [
    ...content.map(inGroup(FIELD_GROUP.CONTENT)),
    ...appearance.map(inGroup(FIELD_GROUP.APPEARANCE)),
  ],
});

const displayModeFields = (
  displayMode: TCardModuleAppearanceOptions['displayMode'],
) => {
  if (!displayMode) return [];

  return [displayModeField(displayMode === true ? undefined : displayMode)];
};

export const cardModuleAppearance = ({
  content,
  fieldsets = [],
  beforeDisplayMode = [],
  displayMode = false,
  headingAlignment,
  afterHeadingAlignment = [],
  layout = wideLayoutField(),
  hasColumns = true,
}: TCardModuleAppearanceOptions) =>
  moduleAppearance({
    content,
    fieldsets: [...fieldsets, CARDS_FIELDSET],
    appearance: [
      brandVariantField(),
      ...beforeDisplayMode,
      ...displayModeFields(displayMode),
      ...alignmentFields(headingAlignment),
      ...afterHeadingAlignment,
      ...cardsFieldsetFields(
        hasColumns,
        displayMode ? isCarouselMode : undefined,
      ),
      layout,
    ],
  });

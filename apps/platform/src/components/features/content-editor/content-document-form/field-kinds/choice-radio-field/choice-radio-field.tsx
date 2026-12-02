'use client';

import {
  readChoice,
  toChoiceOptions,
} from '@platform/components/features/content-editor/content-document-form/field-kinds/choice-options';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { toFormFieldProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/form-field-props';
import { optionTileGlyph } from '@platform/components/features/content-editor/fields/option-tile-glyph';
import { FormField } from '@platform/components/shared/form-field';
import { SegmentedRadioGroup } from '@platform/components/shared/segmented-control';
import {
  SEGMENTED_RADIO_LAYOUT,
  type TSegmentedRadioLayout,
} from '@platform/constants/segmented-control';

type TChoiceRadioFieldProps = TFieldKindProps & {
  layout?: TSegmentedRadioLayout;
};

export const ChoiceRadioField = ({
  layout = SEGMENTED_RADIO_LAYOUT.TRACK,
  ...props
}: TChoiceRadioFieldProps) => {
  const { value, onChange, copy, access } = props;
  const isTiles = layout === SEGMENTED_RADIO_LAYOUT.TILES;
  const options = toChoiceOptions(props).map((option) => ({
    ...option,
    glyph: isTiles ? optionTileGlyph(option.value) : undefined,
  }));

  return (
    <FormField {...toFormFieldProps(copy, access, true)}>
      <SegmentedRadioGroup
        options={options}
        value={readChoice(value) ?? ''}
        onChange={onChange}
        aria={{ label: copy.label, describedBy: access.describedBy }}
        lock={{ isLocked: access.isReadOnly || Boolean(access.lockReason) }}
        layout={layout}
      />
    </FormField>
  );
};

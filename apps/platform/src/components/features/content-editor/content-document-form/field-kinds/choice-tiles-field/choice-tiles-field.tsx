import { ChoiceRadioField } from '@platform/components/features/content-editor/content-document-form/field-kinds/choice-radio-field/choice-radio-field';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { SEGMENTED_RADIO_LAYOUT } from '@platform/constants/segmented-control';

export const ChoiceTilesField = (props: TFieldKindProps) => (
  <ChoiceRadioField {...props} layout={SEGMENTED_RADIO_LAYOUT.TILES} />
);

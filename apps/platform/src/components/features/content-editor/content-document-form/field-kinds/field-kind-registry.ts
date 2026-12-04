import { ArrayOfModulesKind } from '@platform/components/features/content-editor/content-document-form/field-kinds/array-of-modules-kind/array-of-modules-kind';
import { ArrayOfObjectsField } from '@platform/components/features/content-editor/content-document-form/field-kinds/array-of-objects-field/array-of-objects-field';
import { ArrayOfReferencesKind } from '@platform/components/features/content-editor/content-document-form/field-kinds/array-of-references-kind/array-of-references-kind';
import { BooleanField } from '@platform/components/features/content-editor/content-document-form/field-kinds/boolean-field/boolean-field';
import { ChoiceDropdownField } from '@platform/components/features/content-editor/content-document-form/field-kinds/choice-dropdown-field/choice-dropdown-field';
import { ChoiceRadioField } from '@platform/components/features/content-editor/content-document-form/field-kinds/choice-radio-field/choice-radio-field';
import { ChoiceSegmentedField } from '@platform/components/features/content-editor/content-document-form/field-kinds/choice-segmented-field/choice-segmented-field';
import { ChoiceTilesField } from '@platform/components/features/content-editor/content-document-form/field-kinds/choice-tiles-field/choice-tiles-field';
import { CodeLanguageKind } from '@platform/components/features/content-editor/content-document-form/field-kinds/code-language-kind/code-language-kind';
import { ComingSoonField } from '@platform/components/features/content-editor/content-document-form/field-kinds/coming-soon-field/coming-soon-field';
import { DateTimeField } from '@platform/components/features/content-editor/content-document-form/field-kinds/date-time-field/date-time-field';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { HighlightedLinesKind } from '@platform/components/features/content-editor/content-document-form/field-kinds/highlighted-lines-kind/highlighted-lines-kind';
import { ImageKind } from '@platform/components/features/content-editor/content-document-form/field-kinds/image-kind/image-kind';
import { NumberField } from '@platform/components/features/content-editor/content-document-form/field-kinds/number-field/number-field';
import { ReferenceKind } from '@platform/components/features/content-editor/content-document-form/field-kinds/reference-kind/reference-kind';
import { RichTextKindField } from '@platform/components/features/content-editor/content-document-form/field-kinds/rich-text-kind-field/rich-text-kind-field';
import { SlugField } from '@platform/components/features/content-editor/content-document-form/field-kinds/slug-field/slug-field';
import { StringField } from '@platform/components/features/content-editor/content-document-form/field-kinds/string-field/string-field';
import { TableKind } from '@platform/components/features/content-editor/content-document-form/field-kinds/table-kind/table-kind';
import { TextField } from '@platform/components/features/content-editor/content-document-form/field-kinds/text-field/text-field';
import { UrlField } from '@platform/components/features/content-editor/content-document-form/field-kinds/url-field/url-field';
import {
  CONTENT_FIELD_KIND,
  type TContentFieldKind,
} from '@platform/constants/content-editor';
import type { ComponentType } from 'react';

export const FIELD_KIND_COMPONENTS = {
  [CONTENT_FIELD_KIND.STRING]: StringField,
  [CONTENT_FIELD_KIND.TEXT]: TextField,
  [CONTENT_FIELD_KIND.NUMBER]: NumberField,
  [CONTENT_FIELD_KIND.URL]: UrlField,
  [CONTENT_FIELD_KIND.BOOLEAN]: BooleanField,
  [CONTENT_FIELD_KIND.CHOICE_DROPDOWN]: ChoiceDropdownField,
  [CONTENT_FIELD_KIND.CHOICE_RADIO]: ChoiceRadioField,
  [CONTENT_FIELD_KIND.CHOICE_SEGMENTED]: ChoiceSegmentedField,
  [CONTENT_FIELD_KIND.CHOICE_TILES]: ChoiceTilesField,
  [CONTENT_FIELD_KIND.SLUG]: SlugField,
  [CONTENT_FIELD_KIND.DATETIME]: DateTimeField,
  [CONTENT_FIELD_KIND.REFERENCE]: ReferenceKind,
  [CONTENT_FIELD_KIND.ARRAY_OF_REFERENCES]: ArrayOfReferencesKind,
  [CONTENT_FIELD_KIND.ARRAY_OF_MODULES]: ArrayOfModulesKind,
  [CONTENT_FIELD_KIND.ARRAY_OF_OBJECTS]: ArrayOfObjectsField,
  [CONTENT_FIELD_KIND.IMAGE]: ImageKind,
  [CONTENT_FIELD_KIND.RICH_TEXT]: RichTextKindField,
  [CONTENT_FIELD_KIND.CODE]: ComingSoonField,
  [CONTENT_FIELD_KIND.TABLE]: TableKind,
  [CONTENT_FIELD_KIND.CODE_LANGUAGE]: CodeLanguageKind,
  [CONTENT_FIELD_KIND.HIGHLIGHTED_LINES]: HighlightedLinesKind,
} as const satisfies Record<
  Exclude<TContentFieldKind, typeof CONTENT_FIELD_KIND.GROUP>,
  ComponentType<TFieldKindProps>
>;

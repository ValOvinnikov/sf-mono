import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import type { TFieldGroup } from '@shinefold/config/constants';
import type { TDocumentType, TFieldset } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';

export type TContentDocumentCard = {
  key: string;
  fieldset: TMaybeUndefined<TFieldset>;
  fieldNames: readonly string[];
};

const MAIN_CARD_KEY = '';

export const fieldGroup = (
  field: TMaybeUndefined<TDocumentType['fields'][number]>,
  groups: TDocumentType['groups'] = [],
): TMaybeUndefined<TFieldGroup> => field?.group ?? groups[0];

export const contentDocumentCards = (
  { fields, fieldsets = [], groups = [] }: TDocumentType,
  group: TMaybeUndefined<TFieldGroup>,
): readonly TContentDocumentCard[] =>
  fields
    .filter((field) => !group || fieldGroup(field, groups) === group)
    .reduce<readonly TContentDocumentCard[]>((cards, field) => {
      const key = field.fieldset ?? MAIN_CARD_KEY;
      const existing = cards.find((card) => card.key === key);

      return existing
        ? cards.map((card) =>
            card === existing
              ? { ...card, fieldNames: [...card.fieldNames, field.name] }
              : card,
          )
        : [
            ...cards,
            {
              key,
              fieldset: fieldsets.find(({ name }) => name === key),
              fieldNames: [field.name],
            },
          ];
    }, []);

export const contentCardTitleKey = (
  typeName: string,
  { fieldset }: TContentDocumentCard,
): string =>
  fieldset
    ? contentModelCopy.fieldset(typeName, fieldset.name)
    : contentModelCopy.typeTitle(typeName);

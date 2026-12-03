import { SANITY_BUILT_IN_TYPE } from '@platform/constants/content-editor';
import type { TMediaTile } from '@platform/server/content/media/media-library-shapes';
import { getImageFields } from '@platform/utils/content-field-kind/content-field-kind';
import { writeLocalizedFieldValue } from '@platform/utils/localized-field-value/localized-field-value';
import {
  readReferenceId,
  toAssetReference,
} from '@platform/utils/reference-value/reference-value';
import { FIELD_KIND, type TLocaleIsoCode } from '@shinefold/config/constants';
import {
  hasLocalizedValue,
  readLocalizedString,
  readObject,
  type TContentModelContext,
  type TContentValue,
  type TField,
  type TNamedField,
  toLocalizedSuffix,
  toLocalizedValueTypeValue,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { TFocalPoint } from '@shinefold/db/queries/content-assets';
import { isNull, isString, isUndefined } from '@shinefold/utils/primitives';
import { omit } from 'remeda';
import { z } from 'zod';

export const IMAGE_ALT_FIELD = 'alt';
const WHOLE_IMAGE = 1;

const hotspotSchema = z.object({ x: z.number(), y: z.number() });

const imageTypeName = (field: TField): string =>
  field.kind === FIELD_KIND.NAMED ? field.type : SANITY_BUILT_IN_TYPE.IMAGE;

export const imageAltField = (field: TField): TMaybeUndefined<TNamedField> =>
  getImageFields(field)?.fields.find(({ name }) => name === IMAGE_ALT_FIELD);

export const readImageAssetId = (value: unknown): TMaybeUndefined<string> =>
  readReferenceId(readObject(value).asset);

export const readImageAltText = (
  value: unknown,
  language: TLocaleIsoCode,
): string => {
  const alt = readObject(value)[IMAGE_ALT_FIELD];

  return (isString(alt) ? alt : readLocalizedString(alt, language)) ?? '';
};

export const imageFocalPoint = ({
  focalX,
  focalY,
}: TMediaTile): TMaybeUndefined<TFocalPoint> =>
  isNull(focalX) || isNull(focalY) ? undefined : { x: focalX, y: focalY };

export const readImageHotspot = (
  value: unknown,
): TMaybeUndefined<TFocalPoint> => {
  const hotspot = hotspotSchema.safeParse(readObject(value).hotspot);

  return hotspot.success ? hotspot.data : undefined;
};

const fillAltText = (
  alt: unknown,
  altField: TNamedField,
  imageAltText: TMediaTile['altText'],
  { defaultLanguage, liveLanguages }: TContentModelContext,
): unknown => {
  if (altField.kind !== FIELD_KIND.LOCALIZED) {
    return isString(alt) && alt.trim() ? alt : imageAltText[defaultLanguage];
  }

  const entryType = toLocalizedValueTypeValue(toLocalizedSuffix(altField.of));

  return liveLanguages.reduce<unknown>((filled, language) => {
    const text = imageAltText[language];

    return text && !hasLocalizedValue(filled, language)
      ? writeLocalizedFieldValue(filled, language, entryType, text)
      : filled;
  }, alt);
};

export const chooseImageValue = (
  value: unknown,
  field: TField,
  image: TMediaTile,
  context: TContentModelContext,
): TContentValue => {
  const current = readObject(value);
  const altField = imageAltField(field);
  const alt =
    altField &&
    fillAltText(current[IMAGE_ALT_FIELD], altField, image.altText, context);

  return {
    ...omit(current, ['hotspot']),
    _type: imageTypeName(field),
    asset: toAssetReference(image.id),
    ...(!isUndefined(alt) && { [IMAGE_ALT_FIELD]: alt }),
  };
};

export const withImageHotspot = (
  value: unknown,
  point: TMaybeUndefined<TFocalPoint>,
): TContentValue => {
  const current = omit(readObject(value), ['hotspot']);

  return point
    ? {
        ...current,
        hotspot: { ...point, width: WHOLE_IMAGE, height: WHOLE_IMAGE },
      }
    : current;
};

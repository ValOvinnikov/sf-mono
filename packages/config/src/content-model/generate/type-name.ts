const LOCALIZED_TYPE_PREFIX = 'InternationalizedArray';

export const toTypeName = (name: string): string =>
  name
    .split('.')
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join('');

export const toReferenceTypeName = (target: string): string =>
  `${toTypeName(target)}Reference`;

export const toLocalizedTypeName = (suffix: string): string =>
  `${LOCALIZED_TYPE_PREFIX}${suffix}`;

export const toLocalizedValueTypeName = (suffix: string): string =>
  `${toLocalizedTypeName(suffix)}Value`;

export const toLocalizedValueTypeValue = (suffix: string): string => {
  const typeName = toLocalizedValueTypeName(suffix);

  return `${typeName.charAt(0).toLowerCase()}${typeName.slice(1)}`;
};

const FIELD_BRAND: unique symbol = Symbol('field');

export const FIELD_BRAND_MARK = { [FIELD_BRAND]: true } as const;

export type TFieldBrand = typeof FIELD_BRAND_MARK;

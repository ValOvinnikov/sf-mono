// Pages and posts per site, every plan; holds until heavy site queries move to SQL.
export const CONTENT_CEILING = 2_000;
// The share of the ceiling at which the operator gets a warning finding, early enough to act.
export const CONTENT_CEILING_WARNING_RATIO = 0.8;

import { firstSearchParam } from './first-search-param';

const VALUE = 'harbour';
const SECOND_VALUE = 'meadow';

describe(firstSearchParam, () => {
  it('returns a single value as it is', () => {
    expect(firstSearchParam(VALUE)).toBe(VALUE);
  });

  it('returns the first of a repeated param', () => {
    expect(firstSearchParam([VALUE, SECOND_VALUE])).toBe(VALUE);
  });

  it('returns undefined when the param is missing', () => {
    expect(firstSearchParam(undefined)).toBeUndefined();
  });
});

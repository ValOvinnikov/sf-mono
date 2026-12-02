import { toObjectPosition } from './to-object-position';

describe(toObjectPosition, () => {
  it.each([
    [{ x: 0.5, y: 0.5 }, '50% 50%'],
    [{ x: 0.2, y: 0.8 }, '20% 80%'],
    [{ x: 0, y: 1 }, '0% 100%'],
  ])('places the point %o at %s', (point, position) => {
    expect(toObjectPosition(point)).toBe(position);
  });
});

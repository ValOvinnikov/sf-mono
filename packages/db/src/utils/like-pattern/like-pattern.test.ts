import { toContainsLikePattern } from './like-pattern';

describe(toContainsLikePattern, () => {
  it('matches the search anywhere in the value', () => {
    expect(toContainsLikePattern('dusk')).toBe('%dusk%');
  });

  it('matches the LIKE wildcards and the escape character as themselves', () => {
    expect(toContainsLikePattern('50%_off\\')).toBe('%50\\%\\_off\\\\%');
  });
});

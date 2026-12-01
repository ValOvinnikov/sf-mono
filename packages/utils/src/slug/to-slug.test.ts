import { SLUG_MAX_LENGTH, toSlug } from './to-slug';

const LONG_WORD = 'a'.repeat(SLUG_MAX_LENGTH * 2);
const LONG_SENTENCE = Array.from(
  { length: SLUG_MAX_LENGTH },
  () => 'word',
).join(' ');

describe(toSlug, () => {
  it('lowercases a title and joins its words with one hyphen', () => {
    expect(toSlug('Pricing, explained')).toBe('pricing-explained');
  });

  it('folds accented letters to their plain letter', () => {
    expect(toSlug('Café crème')).toBe('cafe-creme');
  });

  it('collapses runs of spaces, hyphens and punctuation and trims both ends', () => {
    expect(toSlug('  --Hello,,  world!!--  ')).toBe('hello-world');
  });

  it('spells out a symbol the way the Studio does', () => {
    expect(toSlug('Rock & Roll')).toBe('rock-and-roll');
  });

  it.each([
    ['a long single word', LONG_WORD],
    ['a long sentence', LONG_SENTENCE],
  ])('cuts %s to the Studio limit', (_label, text) => {
    expect(toSlug(text).length).toBeLessThanOrEqual(SLUG_MAX_LENGTH);
  });

  it.each([
    ['empty text', ''],
    ['all-punctuation text', '!!!'],
  ])('gives an empty slug for %s', (_label, text) => {
    expect(toSlug(text)).toBe('');
  });

  it.each([
    ['About the Author', 'about-the-author'],
    ['Get in Touch', 'get-in-touch'],
    ['How I Work', 'how-i-work'],
    ['Read the Writing', 'read-the-writing'],
    ['QA Related Reading', 'qa-related-reading'],
    ['FAQ', 'faq'],
  ])('gives starter title %s the Studio slug', (title, slug) => {
    expect(toSlug(title)).toBe(slug);
  });
});

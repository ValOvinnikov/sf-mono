const isUpperCase = (character: string, locale: string): boolean =>
  character !== character.toLocaleLowerCase(locale);

export const lowerInitial = (text: string, locale: string): string => {
  const [first = '', second = ''] = text;

  return isUpperCase(second, locale)
    ? text
    : `${first.toLocaleLowerCase(locale)}${text.slice(first.length)}`;
};

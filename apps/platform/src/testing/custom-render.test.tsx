import { useTranslations } from 'next-intl';

import { renderWithIntl } from './custom-render';

const MISSING_KEY = 'contentModel.page_home.fields.noSuchField.label';

const MissingMessage = () => {
  const t = useTranslations();

  return <p>{t(MISSING_KEY)}</p>;
};

describe('renderWithIntl', () => {
  it('fails a render that reads a key with no message, naming the key', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => renderWithIntl(<MissingMessage />)).toThrow(MISSING_KEY);
  });
});

import { faker } from '@faker-js/faker';

import { isPermanentContentType } from './permanent-content-type';

faker.seed(8518);

describe(isPermanentContentType, () => {
  it.each([
    'settings_site',
    'settings_navigation',
    'settings_footer',
    'page_home',
    'page_postIndex',
    'page_topicIndex',
    'page_tagIndex',
    'page_privacyIndex',
    'page_legalIndex',
    'page_cookieStatement',
  ])('is permanent for %s', (typeName) => {
    expect(isPermanentContentType(typeName)).toBe(true);
  });

  it.each([
    'page_landing',
    'page_post',
    'page_topic',
    'blog_topic',
    'module_newsletter',
    'redirect',
    faker.lorem.word(),
  ])('is not permanent for %s', (typeName) => {
    expect(isPermanentContentType(typeName)).toBe(false);
  });
});

import { routes } from '@shinefold/config/routes';
import { QA_DOCUMENT_IDS } from '@shinefold/config/starter-content/qa-document-ids';
import {
  QA_GROWTH_MODULE_PAGE,
  QA_MODULE_PAGES,
} from '@shinefold/config/starter-content/qa-module-page-list';
import { MODULES_SECTION_SLUG } from '@shinefold/config/starter-content/qa-module-pages';
import { QA_POST_SLUGS } from '@shinefold/config/starter-content/qa-posts';

const qaPostSlug = (index: number): string => {
  const slug = QA_POST_SLUGS[index];

  if (!slug) {
    throw new Error(`The QA fixture has no post at index ${index}.`);
  }

  return slug;
};

export const QA_FIRST_POST_SLUG = qaPostSlug(0);
export const QA_SECOND_POST_SLUG = qaPostSlug(1);

const qaModulePagePath = (moduleId: string): string => {
  const page = QA_MODULE_PAGES.find(({ module }) => module?.id === moduleId);

  if (!page) {
    throw new Error(`No QA module page holds ${moduleId}.`);
  }

  return `/${MODULES_SECTION_SLUG}/${page.key}`;
};

export const QA_NEWSLETTER_PATH = qaModulePagePath(QA_DOCUMENT_IDS.NEWSLETTER);

const qaGrowthModuleId = (): string => {
  const { key, module } = QA_GROWTH_MODULE_PAGE;

  if (!module) {
    throw new Error(`The QA Growth module page ${key} holds no module.`);
  }

  return module.id;
};

export const QA_GROWTH_MODULE_ID = qaGrowthModuleId();
export const QA_GROWTH_MODULE_PATH = routes.landingPage(
  QA_GROWTH_MODULE_PAGE.key,
);

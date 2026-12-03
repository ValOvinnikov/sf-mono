import { service } from '@shinefold/service';
import { HERO_BLOG_LOG } from '@web/constants/hero-blog';
import type { IHeroModuleComponentProps } from '@web/modules/module-renderer';
import { getRequestContext } from '@web/server/request-context/request-context';
import { logger } from '@web/utils/logger/logger';

import { HeroBlogModuleView } from './hero-blog-module-view';

export const HeroBlogModule = async ({
  id,
  headingLevel,
}: IHeroModuleComponentProps) => {
  const { sanityContext } = await getRequestContext();
  const result = await service.modules.heroBlog.v1.getHeroBlog(
    id,
    sanityContext,
  );

  if (!result.ok) {
    logger.error(HERO_BLOG_LOG.MODULE_FETCH_FAILED, {
      id,
      error: result.error,
    });
    return null;
  }

  const { data } = result;

  if (!data.hasPost) {
    if (!data.isPostUntranslated) {
      logger.error(HERO_BLOG_LOG.POST_UNRESOLVED, { id });
    }
    return null;
  }

  return (
    <HeroBlogModuleView id={id} headingLevel={headingLevel} module={data} />
  );
};

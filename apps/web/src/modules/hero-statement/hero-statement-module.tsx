import { service } from '@shinefold/service';
import { HERO_STATEMENT_LOG } from '@web/constants/hero-statement';
import type { IHeroModuleComponentProps } from '@web/modules/module-renderer';
import { getRequestContext } from '@web/server/request-context/request-context';
import { logger } from '@web/utils/logger/logger';

import { HeroStatementModuleView } from './hero-statement-module-view';

export const HeroStatementModule = async ({
  id,
  headingLevel,
}: IHeroModuleComponentProps) => {
  const { sanityContext } = await getRequestContext();
  const result = await service.modules.heroStatement.v1.getHeroStatement(
    id,
    sanityContext,
  );

  if (!result.ok) {
    logger.error(HERO_STATEMENT_LOG.MODULE_FETCH_FAILED, {
      id,
      error: result.error,
    });
    return null;
  }

  return (
    <HeroStatementModuleView
      id={id}
      headingLevel={headingLevel}
      module={result.data}
    />
  );
};

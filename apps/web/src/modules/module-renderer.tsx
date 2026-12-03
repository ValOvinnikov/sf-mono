import type { TTaxonomyKind } from '@shinefold/config';
import type { TModule } from '@shinefold/service';
import type { THeadingLevel } from '@shinefold/ui/lib/react';
import {
  MODULE_RENDERER_LOG,
  MODULE_SLOT_TEST_ID,
} from '@web/constants/module-renderer';
import { PreviewModuleFrame } from '@web/modules/components/preview-module-frame/preview-module-frame';
import { ModuleGate } from '@web/modules/module-gate/module-gate';
import { isModuleEntitled } from '@web/server/settings-features/is-module-entitled/is-module-entitled';
import { logger } from '@web/utils/logger/logger';
import type { PropsWithChildren, ReactNode } from 'react';
import { isNullish } from 'remeda';

import { moduleSlotVariants } from './module-renderer-variants';

export type TModuleComponentProps = PropsWithChildren<{
  id: string;
  context?: {
    post?: { id: string };
    homePage?: { id: string };
    landingPage?: { id: string; path: string };
    page?: number;
    archive?: {
      id: string;
      kind: TTaxonomyKind;
      slug: string;
      name: string;
    };
  };
}>;

export type TModuleComponent = (
  props: TModuleComponentProps,
) => Promise<ReactNode>;

type TModuleMap = Partial<
  Record<
    string,
    (props: TModuleComponentProps) => ReactNode | Promise<ReactNode>
  >
>;

interface IModuleSlot {
  moduleType: TModule['type'];
  node: ReactNode;
}

export interface IRenderModulesProps {
  modules: TModule[];
  map: TModuleMap;
  context?: TModuleComponentProps['context'];
  slot?: IModuleSlot;
}

export const renderModules = ({
  modules,
  map,
  context,
  slot,
}: IRenderModulesProps): ReactNode => {
  const slotHostId = slot
    ? modules.find(({ type }) => type === slot.moduleType)?.id
    : undefined;

  return (
    <>
      {slot && !slotHostId ? (
        <div className={moduleSlotVariants()} data-testid={MODULE_SLOT_TEST_ID}>
          {slot.node}
        </div>
      ) : null}
      {modules.map((module) => {
        const Component = map[module.type];

        if (!Component) {
          logger.warn(MODULE_RENDERER_LOG.UNKNOWN_MODULE_TYPE, {
            moduleType: module.type,
          });
          return null;
        }

        return (
          <ModuleGate key={module.id} moduleType={module.type}>
            <PreviewModuleFrame moduleId={module.id}>
              <Component id={module.id} context={context}>
                {module.id === slotHostId ? slot?.node : undefined}
              </Component>
            </PreviewModuleFrame>
          </ModuleGate>
        );
      })}
    </>
  );
};

export interface IHeroModuleComponentProps {
  id: string;
  headingLevel?: THeadingLevel;
}

type THeroModuleMap = Partial<
  Record<
    string,
    (props: IHeroModuleComponentProps) => ReactNode | Promise<ReactNode>
  >
>;

export interface IRenderHeroModuleProps {
  hero: TModule;
  map: THeroModuleMap;
  headingLevel?: THeadingLevel;
}

export const renderHeroModule = async ({
  hero,
  map,
  headingLevel,
}: IRenderHeroModuleProps): Promise<ReactNode> => {
  const Component = map[hero.type];

  if (!Component) {
    logger.warn(MODULE_RENDERER_LOG.UNKNOWN_HERO_TYPE, { heroType: hero.type });
    return null;
  }

  if (!(await isModuleEntitled(hero.type))) return null;

  const heroNode = await Component({ id: hero.id, headingLevel });
  if (isNullish(heroNode)) return heroNode;

  return <PreviewModuleFrame moduleId={hero.id}>{heroNode}</PreviewModuleFrame>;
};

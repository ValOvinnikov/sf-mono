import {
  CONTENT_ROUTE_REVALIDATE_SECONDS,
  type ITenantLocalizedParams,
} from '@shinefold/config';
import { enterDraftPreview } from '@web/server/draft-preview/enter-draft-preview/enter-draft-preview';
import { enterRequestContext } from '@web/server/request-context/request-context';
import { customRenderAsync } from '@web/testing/custom-render';
import { createMockFaker } from '@web/testing/mock-faker';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

const mockFaker = createMockFaker(7648);

const MOCK_METADATA: Metadata = { title: mockFaker.lorem.words(2) };

export interface IRouteProps<TParams extends ITenantLocalizedParams> {
  params: Promise<TParams>;
}

interface IRouteContractOptions<
  TParams extends ITenantLocalizedParams,
  TArgs extends unknown[],
> {
  page: (props: IRouteProps<TParams>) => Promise<ReactNode>;
  generateMetadata: (props: IRouteProps<TParams>) => Promise<Metadata>;
  params: NoInfer<Promise<TParams>>;
  buildMetadata: (...args: TArgs) => Promise<Metadata>;
  buildMetadataArgs: NoInfer<TArgs>;
}

interface IPageRouteContractOptions<
  TParams extends ITenantLocalizedParams,
  TArgs extends unknown[],
> extends IRouteContractOptions<TParams, TArgs> {
  revalidate: number;
}

type TEnterRoute = (params: Promise<ITenantLocalizedParams>) => Promise<void>;

const testRouteEntryContract = <
  TParams extends ITenantLocalizedParams,
  TArgs extends unknown[],
>(
  enterRoute: TEnterRoute,
  {
    page,
    generateMetadata,
    params,
    buildMetadata,
    buildMetadataArgs,
  }: IRouteContractOptions<TParams, TArgs>,
) => {
  describe(`<${page.name}/>`, () => {
    it('enters the route with the route params', async () => {
      await customRenderAsync(page, { params })();

      expect(enterRoute).toHaveBeenCalledWith(params);
    });
  });

  describe(generateMetadata, () => {
    let metadata: Metadata;

    beforeEach(async () => {
      vi.mocked(buildMetadata).mockResolvedValue(MOCK_METADATA);
      metadata = await generateMetadata({ params });
    });

    it('returns the metadata built for the route', () => {
      expect(metadata).toBe(MOCK_METADATA);
    });

    it('builds the metadata from the route params', () => {
      expect(buildMetadata).toHaveBeenCalledWith(...buildMetadataArgs);
    });

    it('enters the route from the route params', () => {
      expect(enterRoute).toHaveBeenCalledWith(params);
    });

    it('enters the route before building the metadata', () => {
      const [enteredAt] = vi.mocked(enterRoute).mock.invocationCallOrder;
      const [builtAt] = vi.mocked(buildMetadata).mock.invocationCallOrder;

      expect(builtAt).toBeGreaterThan(enteredAt ?? Number.POSITIVE_INFINITY);
    });
  });
};

export const testPageRouteContract = <
  TParams extends ITenantLocalizedParams,
  TArgs extends unknown[],
>({
  revalidate,
  ...options
}: IPageRouteContractOptions<TParams, TArgs>) => {
  describe('page route contract', () => {
    it('declares the shared content-route revalidate backstop', () => {
      expect(revalidate).toBe(CONTENT_ROUTE_REVALIDATE_SECONDS);
    });

    testRouteEntryContract(enterRequestContext, options);
  });
};

export const testDraftPageRouteContract = <
  TParams extends ITenantLocalizedParams,
  TArgs extends unknown[],
>(
  options: IRouteContractOptions<TParams, TArgs>,
) => {
  describe('draft page route contract', () => {
    testRouteEntryContract(enterDraftPreview, options);
  });
};

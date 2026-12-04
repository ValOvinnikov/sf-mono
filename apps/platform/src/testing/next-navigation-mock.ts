import { createRouterStub } from '@platform/testing/router-stub';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';

// Total: an export not listed here is undefined, so add it here, never per test.
// createNavigation reads permanentRedirect at import, so it must exist.
export const nextNavigationMock = () => ({
  redirect: vi.fn(() => {
    throw new Error(NEXT_NAVIGATION_ERROR.NEXT_REDIRECT);
  }),
  notFound: vi.fn(() => {
    throw new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND);
  }),
  permanentRedirect: vi.fn(() => {
    throw new Error(NEXT_NAVIGATION_ERROR.NEXT_REDIRECT);
  }),
  unstable_isUnrecognizedActionError: vi.fn(() => false),
  unstable_rethrow: vi.fn(),
  useParams: vi.fn(() => ({})),
  usePathname: vi.fn(() => '/'),
  useSelectedLayoutSegment: vi.fn(() => null),
  useRouter: vi.fn(createRouterStub),
  useSearchParams: vi.fn(() => new URLSearchParams()),
});

import { useSearchParams } from 'next/navigation';

type TSearchParams = ReturnType<typeof useSearchParams>;

export const mockSearchParams = (query: string) => {
  vi.mocked(useSearchParams).mockReturnValue(
    new URLSearchParams(query) as TSearchParams,
  );
};

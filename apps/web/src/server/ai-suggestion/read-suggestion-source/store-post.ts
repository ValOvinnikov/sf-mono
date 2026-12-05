import type { Page_post } from '@shinefold/config';
import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import type {
  TContentDocument,
  TWithoutSanitySystemFields,
} from '@shinefold/config/types';

export type TStorePost = TContentDocument &
  TWithoutSanitySystemFields<Page_post>;

export const isStorePost = (
  document: TContentDocument,
): document is TStorePost => document._type === POST_PAGE_TYPE;

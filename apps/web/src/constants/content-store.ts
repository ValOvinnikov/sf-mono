import { BYTES_PER_MB } from '@shinefold/config/constants';

// About 18 sites of 1,000 posts at roughly 0.7 MB per 100 posts, or hundreds of small ones.
export const DOCUMENT_SET_CACHE_MAX_BYTES = 128 * BYTES_PER_MB;

export const STORE_QUERY_CACHE_KEY = 'content-store-query';

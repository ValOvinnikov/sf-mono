import type * as TModule from '@web/metadata/topic-metadata/build-topic-metadata';

export const buildTopicMetadata = vi.fn<typeof TModule.buildTopicMetadata>(
  async () => ({}),
);

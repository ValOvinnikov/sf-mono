import { text } from 'drizzle-orm/pg-core';

export const tenantSanityColumns = {
  sanityProjectId: text('sanity_project_id').unique(),
  sanityDataset: text('sanity_dataset'),
  sanityReadTokenEncrypted: text('sanity_read_token_encrypted'),
  sanityWriteTokenEncrypted: text('sanity_write_token_encrypted'),
  sanityManagementTokenEncrypted: text('sanity_management_token_encrypted'),
  sanityManagementRobotId: text('sanity_management_robot_id'),
  revalidateWebhookSecretEncrypted: text('revalidate_webhook_secret_encrypted'),
};

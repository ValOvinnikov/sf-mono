import '@testing-library/jest-dom/vitest';
import './parity.css';

vi.mock('@platform/i18n/base-navigation');
vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/create-content-document-action');
vi.mock('@platform/server/content/create-guide-action');
vi.mock('@platform/server/content/create-template-action');
vi.mock('@platform/server/content/duplicate-content-document-action');
vi.mock('@platform/server/content/link-author-action');
vi.mock('@platform/server/content/move-content-document-to-trash-action');
vi.mock('@platform/server/content/create-sub-page-action');
vi.mock('@platform/server/content/move-page-action');
vi.mock('@platform/server/content/rename-template-action');
vi.mock('@platform/server/content/reorder-section-pages-action');
vi.mock('@platform/server/team/check-member-access-action');
vi.mock('@platform/server/team/invite-team-member-action');
vi.mock('@platform/server/team/remove-team-member-action');
vi.mock('@platform/server/team/resend-member-invite-action');
vi.mock('@platform/server/team/cancel-team-invite-action');
vi.mock('@platform/server/owner-access/check-owner-access-action');
vi.mock('@platform/server/owner-access/resend-owner-invite-action');
vi.mock('@platform/server/subscribers/remove-subscriber-action');
vi.mock('@platform/server/tenants/set-tenant-pin-action');
vi.mock('@platform/server/signup-block/remove-blocked-identity-action');
vi.mock('@platform/server/platform-admins/invite-admin-action');
vi.mock('@platform/server/platform-admins/remove-admin-action');
vi.mock('@platform/server/platform-admins/resend-admin-invite-action');
vi.mock('@platform/server/platform-admins/cancel-admin-invite-action');
vi.mock('@platform/server/content/media/get-field-images-action', () => ({
  getFieldImagesAction: vi.fn(),
}));
vi.mock('@platform/server/content/media/list-media-action', () => ({
  listMediaAction: vi.fn(),
}));
vi.mock('@platform/server/content/list-reference-candidates-action', () => ({
  listReferenceCandidatesAction: vi.fn(),
}));
vi.mock('@platform/server/content/list-saved-links-action', () => ({
  listSavedLinksAction: vi.fn(),
}));
vi.mock('@platform/server/content/media/record-media-upload-action', () => ({
  recordMediaUploadAction: vi.fn(),
}));
vi.mock('@platform/server/content/resolve-rich-text-links-action', () => ({
  resolveRichTextLinksAction: vi.fn(),
}));
vi.mock('@platform/server/content/save-pasted-rich-text-links-action', () => ({
  savePastedRichTextLinksAction: vi.fn(),
}));
vi.mock('@platform/server/content/save-rich-text-link-action', () => ({
  saveRichTextLinkAction: vi.fn(),
}));
vi.mock('next/navigation', async () =>
  (await import('@platform/testing/next-navigation-mock')).nextNavigationMock(),
);

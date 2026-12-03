import '@testing-library/jest-dom/vitest';
import './parity.css';

vi.mock('@platform/i18n/base-navigation');
vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/create-content-document-action');
vi.mock('@platform/server/content/duplicate-content-document-action');
vi.mock('@platform/server/content/link-author-action');
vi.mock('@platform/server/content/move-content-document-to-trash-action');
vi.mock('@platform/server/content/create-sub-page-action');
vi.mock('@platform/server/content/move-page-action');
vi.mock('@platform/server/content/reorder-section-pages-action');

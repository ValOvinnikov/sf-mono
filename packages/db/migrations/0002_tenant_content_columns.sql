ALTER TABLE "tenants" ADD COLUMN "content_source" text DEFAULT 'SANITY' NOT NULL;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "content_version" integer DEFAULT 0 NOT NULL;
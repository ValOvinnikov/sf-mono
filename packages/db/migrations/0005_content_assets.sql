CREATE TABLE "content_assets" (
	"tenant_id" uuid NOT NULL,
	"id" text NOT NULL,
	"url" text NOT NULL,
	"media_type" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"width" integer,
	"height" integer,
	"blur_placeholder" text,
	"original_filename" text NOT NULL,
	"alt_text" jsonb,
	"focal_x" real,
	"focal_y" real,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"created_by" text,
	"deleted_at" timestamp,
	"deleted_by" text,
	CONSTRAINT "content_assets_tenant_id_id_pk" PRIMARY KEY("tenant_id","id"),
	CONSTRAINT "content_assets_focal_point_in_image" CHECK (("content_assets"."focal_x" is null) = ("content_assets"."focal_y" is null) and "content_assets"."focal_x" between 0 and 1 and "content_assets"."focal_y" between 0 and 1)
);
--> statement-breakpoint
ALTER TABLE "content_assets" ADD CONSTRAINT "content_assets_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_assets" ADD CONSTRAINT "content_assets_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_assets" ADD CONSTRAINT "content_assets_deleted_by_users_id_fk" FOREIGN KEY ("deleted_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "content_assets_tenant_deleted_idx" ON "content_assets" USING btree ("tenant_id","deleted_at");
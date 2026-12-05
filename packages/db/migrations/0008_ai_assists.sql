CREATE TYPE "public"."ai_assistance_mode" AS ENUM('AUTOMATIC', 'ON_REQUEST', 'OFF');--> statement-breakpoint
ALTER TABLE "takeaway_generation_counts" RENAME TO "ai_assist_counts";--> statement-breakpoint
ALTER TABLE "ai_assist_counts" DROP CONSTRAINT "takeaway_generation_counts_tenant_id_tenants_id_fk";
--> statement-breakpoint
ALTER TABLE "ai_assist_counts" DROP CONSTRAINT "takeaway_generation_counts_tenant_id_month_pk";--> statement-breakpoint
ALTER TABLE "ai_assist_counts" ADD CONSTRAINT "ai_assist_counts_tenant_id_month_pk" PRIMARY KEY("tenant_id","month");--> statement-breakpoint
ALTER TABLE "settings_features" ADD COLUMN "ai_assistance_mode" "ai_assistance_mode" DEFAULT 'ON_REQUEST' NOT NULL;--> statement-breakpoint
ALTER TABLE "ai_assist_counts" ADD CONSTRAINT "ai_assist_counts_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;
CREATE TABLE "content_references" (
	"tenant_id" uuid NOT NULL,
	"from_id" text NOT NULL,
	"to_id" text NOT NULL,
	"copy" text NOT NULL,
	CONSTRAINT "content_references_tenant_id_from_id_to_id_copy_pk" PRIMARY KEY("tenant_id","from_id","to_id","copy")
);
--> statement-breakpoint
ALTER TABLE "content_references" ADD CONSTRAINT "content_references_tenant_id_from_id_content_documents_tenant_id_id_fk" FOREIGN KEY ("tenant_id","from_id") REFERENCES "public"."content_documents"("tenant_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "content_references_tenant_to_idx" ON "content_references" USING btree ("tenant_id","to_id");
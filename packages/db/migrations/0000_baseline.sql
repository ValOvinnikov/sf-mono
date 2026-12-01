CREATE TYPE "public"."admin_role" AS ENUM('SUPERADMIN', 'ADMIN', 'MODERATOR');--> statement-breakpoint
CREATE TYPE "public"."granted_via" AS ENUM('BREAK_GLASS', 'PROMOTION', 'INVITE');--> statement-breakpoint
CREATE TYPE "public"."blocked_identity_kind" AS ENUM('ADDRESS', 'DOMAIN');--> statement-breakpoint
CREATE TYPE "public"."membership_role" AS ENUM('OWNER', 'EDITOR', 'READER');--> statement-breakpoint
CREATE TYPE "public"."account_button_style" AS ENUM('PILL', 'CIRCLE');--> statement-breakpoint
CREATE TYPE "public"."account_panel_style" AS ENUM('CARD', 'PROFILE', 'HUB');--> statement-breakpoint
CREATE TYPE "public"."account_phone_placement" AS ENUM('BAR', 'MENU');--> statement-breakpoint
CREATE TYPE "public"."breadcrumb_background" AS ENUM('PRIMARY', 'SECONDARY', 'BRAND_PRIMARY', 'INK');--> statement-breakpoint
CREATE TYPE "public"."busy_button_style" AS ENUM('LABEL', 'KEPT', 'EDGE');--> statement-breakpoint
CREATE TYPE "public"."button_shape" AS ENUM('SQUARE', 'ROUNDED', 'PILL');--> statement-breakpoint
CREATE TYPE "public"."card_style" AS ENUM('ACCENT_BAR', 'OUTLINED', 'FILLED', 'RAISED', 'PLAIN');--> statement-breakpoint
CREATE TYPE "public"."color_mode" AS ENUM('READER', 'LIGHT', 'DARK');--> statement-breakpoint
CREATE TYPE "public"."cookie_settings_button" AS ENUM('HIDDEN', 'SHOWN', 'ONLY');--> statement-breakpoint
CREATE TYPE "public"."density" AS ENUM('DEFAULT', 'COMPACT');--> statement-breakpoint
CREATE TYPE "public"."divider_width" AS ENUM('HAIRLINE', 'BOLD');--> statement-breakpoint
CREATE TYPE "public"."font_choice" AS ENUM('SPACE_GROTESK', 'NEWSREADER', 'JETBRAINS_MONO', 'FRAUNCES', 'INTER');--> statement-breakpoint
CREATE TYPE "public"."footer_background" AS ENUM('PRIMARY', 'SECONDARY', 'BRAND_PRIMARY', 'INK');--> statement-breakpoint
CREATE TYPE "public"."footer_layout" AS ENUM('COLUMNS', 'CENTRED', 'COMPACT', 'BIG_WORDMARK');--> statement-breakpoint
CREATE TYPE "public"."footer_surface" AS ENUM('FULL_WIDTH', 'CARD');--> statement-breakpoint
CREATE TYPE "public"."header_action_phone_placement" AS ENUM('BAR', 'MENU');--> statement-breakpoint
CREATE TYPE "public"."header_action_style" AS ENUM('FILLED', 'OUTLINED', 'PLAIN');--> statement-breakpoint
CREATE TYPE "public"."header_background" AS ENUM('PRIMARY', 'SECONDARY', 'BRAND_PRIMARY', 'INK');--> statement-breakpoint
CREATE TYPE "public"."header_bar_style" AS ENUM('FULL_WIDTH', 'FLOATING');--> statement-breakpoint
CREATE TYPE "public"."header_control_shape" AS ENUM('ROUND', 'ROUNDED', 'SQUARE');--> statement-breakpoint
CREATE TYPE "public"."header_control_style" AS ENUM('OUTLINED', 'SOFT', 'PLAIN');--> statement-breakpoint
CREATE TYPE "public"."header_layout" AS ENUM('CLASSIC', 'LINKS_BESIDE_BRAND', 'CENTRED_LINKS', 'TWO_ROWS', 'CENTRED_BRAND', 'MENU_BUTTON');--> statement-breakpoint
CREATE TYPE "public"."header_submenu_style" AS ENUM('DROPDOWN', 'WIDE_PANEL');--> statement-breakpoint
CREATE TYPE "public"."heading_case" AS ENUM('AS_WRITTEN', 'UPPERCASE');--> statement-breakpoint
CREATE TYPE "public"."heading_weight" AS ENUM('REGULAR', 'MEDIUM', 'SEMIBOLD', 'BOLD');--> statement-breakpoint
CREATE TYPE "public"."image_proportion" AS ENUM('AS_DESIGNED', 'WIDE', 'CLASSIC', 'SQUARE');--> statement-breakpoint
CREATE TYPE "public"."language_switcher_style" AS ENUM('MENU_CODE', 'MENU_GLOBE', 'CODES');--> statement-breakpoint
CREATE TYPE "public"."nav_link_style" AS ENUM('PLAIN', 'UNDERLINE', 'SOFT', 'PILL');--> statement-breakpoint
CREATE TYPE "public"."preset_id" AS ENUM('CONSOLE', 'EDITORIAL', 'SHINEFOLD');--> statement-breakpoint
CREATE TYPE "public"."radius_scale" AS ENUM('NONE', 'SM', 'MD', 'LG', 'XL');--> statement-breakpoint
CREATE TYPE "public"."spinner_style" AS ENUM('BRAILLE', 'RING', 'DOTS', 'PULSE');--> statement-breakpoint
CREATE TYPE "public"."locale_code" AS ENUM('EN', 'NL', 'FR', 'DE', 'ES');--> statement-breakpoint
CREATE TYPE "public"."site_type" AS ENUM('BLOG', 'PORTFOLIO', 'PERSONAL', 'DOCS', 'BLANK', 'BUSINESS', 'PRODUCT');--> statement-breakpoint
CREATE TYPE "public"."tenant_plan" AS ENUM('FREE', 'STARTER', 'GROWTH');--> statement-breakpoint
CREATE TYPE "public"."tenant_status" AS ENUM('ACTIVE', 'SUSPENDED', 'ARCHIVED', 'TRIAL', 'PAST_DUE');--> statement-breakpoint
CREATE SEQUENCE "public"."tenant_suspension_reference_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE TABLE "admin_invites" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email_encrypted" text NOT NULL,
	"email_index" text NOT NULL,
	"email_exact_index" text NOT NULL,
	"role" "admin_role" NOT NULL,
	"invited_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"expires_at" timestamp NOT NULL,
	CONSTRAINT "admin_invites_email_exact_index_unique" UNIQUE("email_exact_index")
);
--> statement-breakpoint
CREATE TABLE "admins" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"role" "admin_role" NOT NULL,
	"granted_by" text,
	"granted_via" "granted_via" NOT NULL,
	"granted_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "admins_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "audit_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" text NOT NULL,
	"action" text NOT NULL,
	"target_type" text NOT NULL,
	"target_id" text NOT NULL,
	"details" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "accounts" (
	"userId" text NOT NULL,
	"type" text NOT NULL,
	"provider" text NOT NULL,
	"providerAccountId" text NOT NULL,
	"refresh_token" text,
	"access_token" text,
	"expires_at" integer,
	"token_type" text,
	"scope" text,
	"id_token" text,
	"session_state" text,
	CONSTRAINT "accounts_provider_providerAccountId_pk" PRIMARY KEY("provider","providerAccountId")
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"sessionToken" text PRIMARY KEY NOT NULL,
	"userId" text NOT NULL,
	"expires" timestamp NOT NULL,
	"app" text DEFAULT 'SITE' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text,
	"email" text,
	"nameEncrypted" text,
	"emailEncrypted" text,
	"emailIndex" text,
	"emailVerified" timestamp,
	"image" text,
	"termsAcceptedAt" timestamp,
	"termsVersion" text,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "verification_tokens" (
	"identifier" text NOT NULL,
	"token" text NOT NULL,
	"expires" timestamp NOT NULL,
	CONSTRAINT "verification_tokens_identifier_token_pk" PRIMARY KEY("identifier","token")
);
--> statement-breakpoint
CREATE TABLE "blocked_signup_identities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" "blocked_identity_kind" NOT NULL,
	"value" text NOT NULL,
	"reason" text NOT NULL,
	"created_by_admin_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "blocked_signup_identities_kind_value_unique" UNIQUE("kind","value")
);
--> statement-breakpoint
CREATE TABLE "bookmarks" (
	"tenant_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"post_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "bookmarks_tenant_id_user_id_post_id_pk" PRIMARY KEY("tenant_id","user_id","post_id")
);
--> statement-breakpoint
CREATE TABLE "custom_domain_claims" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"domain" text NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "custom_domain_claims_tenant_id_unique" UNIQUE("tenant_id")
);
--> statement-breakpoint
CREATE TABLE "email_config" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"logo_asset_url" text,
	"sender_name" text,
	"reply_to_address" text,
	"footer_postal_address" text,
	"contact_recipient" text,
	"email_new_posts" boolean DEFAULT true NOT NULL,
	"newsletter_paused_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "email_config_tenant_id_unique" UNIQUE("tenant_id")
);
--> statement-breakpoint
CREATE TABLE "email_template_logos" (
	"tenant_id" uuid NOT NULL,
	"template_type" text NOT NULL,
	"logo_asset_url" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "email_template_logos_tenant_id_template_type_pk" PRIMARY KEY("tenant_id","template_type")
);
--> statement-breakpoint
CREATE TABLE "email_templates" (
	"tenant_id" uuid NOT NULL,
	"template_type" text NOT NULL,
	"locale" "locale_code" NOT NULL,
	"subject" text,
	"body" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "email_templates_tenant_id_template_type_locale_pk" PRIMARY KEY("tenant_id","template_type","locale")
);
--> statement-breakpoint
CREATE TABLE "email_delivery_events" (
	"event_id" text PRIMARY KEY NOT NULL,
	"tenant_id" uuid NOT NULL,
	"received_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "email_delivery_outcome_counts" (
	"tenant_id" uuid NOT NULL,
	"day" date NOT NULL,
	"outcome" text NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "email_delivery_outcome_counts_tenant_id_day_outcome_pk" PRIMARY KEY("tenant_id","day","outcome")
);
--> statement-breakpoint
CREATE TABLE "email_send_counts" (
	"tenant_id" uuid NOT NULL,
	"day" date NOT NULL,
	"email_type" text NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "email_send_counts_tenant_id_day_email_type_pk" PRIMARY KEY("tenant_id","day","email_type")
);
--> statement-breakpoint
CREATE TABLE "platform_email_send_counts" (
	"day" date NOT NULL,
	"email_type" text NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "platform_email_send_counts_day_email_type_pk" PRIMARY KEY("day","email_type")
);
--> statement-breakpoint
CREATE TABLE "findings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid,
	"source" text NOT NULL,
	"kind" text NOT NULL,
	"severity" text NOT NULL,
	"status" text NOT NULL,
	"dedupe_key" text NOT NULL,
	"details" jsonb,
	"first_seen_at" timestamp DEFAULT now() NOT NULL,
	"last_seen_at" timestamp DEFAULT now() NOT NULL,
	"resolved_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "leads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"name_encrypted" text NOT NULL,
	"email_encrypted" text NOT NULL,
	"email_index" text NOT NULL,
	"message_encrypted" text NOT NULL,
	"source_path" text NOT NULL,
	"source_document_id" text,
	"source_locale" text,
	"read_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "magic_link_send_counters" (
	"key" text PRIMARY KEY NOT NULL,
	"window_started_at" timestamp NOT NULL,
	"count" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "membership_invites" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"email_encrypted" text NOT NULL,
	"email_index" text NOT NULL,
	"email_exact_index" text,
	"role" "membership_role" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"consumed_at" timestamp,
	CONSTRAINT "membership_invites_tenant_id_email_exact_index_unique" UNIQUE("tenant_id","email_exact_index")
);
--> statement-breakpoint
CREATE TABLE "memberships" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"tenant_id" uuid NOT NULL,
	"role" "membership_role" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"locked_at" timestamp,
	"sanity_invite_id" text,
	"sanity_invite_sent_at" timestamp,
	"sanity_invite_accepted_at" timestamp,
	"sanity_user_id" text,
	"sanity_login_provider" text,
	CONSTRAINT "memberships_user_id_tenant_id_unique" UNIQUE("user_id","tenant_id")
);
--> statement-breakpoint
CREATE TABLE "newsletter_limit_notices" (
	"tenant_id" uuid NOT NULL,
	"month" date NOT NULL,
	"kind" text NOT NULL,
	"sent_at" timestamp NOT NULL,
	CONSTRAINT "newsletter_limit_notices_tenant_id_month_kind_pk" PRIMARY KEY("tenant_id","month","kind")
);
--> statement-breakpoint
CREATE TABLE "newsletter_post_sends" (
	"tenant_id" uuid NOT NULL,
	"post_id" text NOT NULL,
	"claimed_at" timestamp NOT NULL,
	"outcome" text,
	"skip_reason" text,
	"post_title" text,
	"post_published_at" timestamp,
	"recipient_count" integer,
	"sent_count" integer DEFAULT 0 NOT NULL,
	"emails_needed" integer,
	"allowance_left" integer,
	"band_ceiling" integer,
	"scheduled_for" timestamp,
	"settled_at" timestamp,
	"hand_started_at" timestamp,
	CONSTRAINT "newsletter_post_sends_tenant_id_post_id_pk" PRIMARY KEY("tenant_id","post_id")
);
--> statement-breakpoint
CREATE TABLE "pinned_tenants" (
	"admin_id" uuid NOT NULL,
	"tenant_id" uuid NOT NULL,
	"pinned_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "pinned_tenants_admin_id_tenant_id_pk" PRIMARY KEY("admin_id","tenant_id")
);
--> statement-breakpoint
CREATE TABLE "settings_features" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"reader_accounts_enabled" boolean DEFAULT false NOT NULL,
	"comments_enabled" boolean DEFAULT false NOT NULL,
	"ratings_enabled" boolean DEFAULT false NOT NULL,
	"bookmarks_enabled" boolean DEFAULT true NOT NULL,
	"newsletter_enabled" boolean DEFAULT false NOT NULL,
	"analytics_enabled" boolean DEFAULT false NOT NULL,
	"consent_banner_enabled" boolean DEFAULT false NOT NULL,
	"contact_form_enabled" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "settings_features_tenant_id_unique" UNIQUE("tenant_id")
);
--> statement-breakpoint
CREATE TABLE "site_config" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"preset" "preset_id" NOT NULL,
	"accent_hue" integer NOT NULL,
	"logo_hue" integer,
	"heading_font" "font_choice" NOT NULL,
	"body_font" "font_choice" NOT NULL,
	"radius_scale" "radius_scale" NOT NULL,
	"density" "density" NOT NULL,
	"language_switcher_style" "language_switcher_style" DEFAULT 'MENU_CODE' NOT NULL,
	"card_style" "card_style" DEFAULT 'ACCENT_BAR' NOT NULL,
	"header_control_style" "header_control_style" DEFAULT 'OUTLINED' NOT NULL,
	"header_control_shape" "header_control_shape" DEFAULT 'ROUND' NOT NULL,
	"header_action_style" "header_action_style" DEFAULT 'FILLED' NOT NULL,
	"header_action_phone_placement" "header_action_phone_placement" DEFAULT 'MENU' NOT NULL,
	"header_layout" "header_layout" DEFAULT 'CLASSIC' NOT NULL,
	"header_submenu_style" "header_submenu_style" DEFAULT 'DROPDOWN' NOT NULL,
	"header_bar_style" "header_bar_style" DEFAULT 'FULL_WIDTH' NOT NULL,
	"header_background" "header_background" DEFAULT 'PRIMARY' NOT NULL,
	"breadcrumb_background" "breadcrumb_background" DEFAULT 'PRIMARY' NOT NULL,
	"nav_link_style" "nav_link_style" DEFAULT 'PLAIN' NOT NULL,
	"heading_weight" "heading_weight" DEFAULT 'MEDIUM' NOT NULL,
	"heading_case" "heading_case" DEFAULT 'AS_WRITTEN' NOT NULL,
	"image_proportion" "image_proportion" DEFAULT 'AS_DESIGNED' NOT NULL,
	"divider_width" "divider_width" DEFAULT 'HAIRLINE' NOT NULL,
	"color_mode" "color_mode" DEFAULT 'READER' NOT NULL,
	"account_button_style" "account_button_style" DEFAULT 'PILL' NOT NULL,
	"account_panel_style" "account_panel_style" DEFAULT 'CARD' NOT NULL,
	"account_phone_placement" "account_phone_placement" DEFAULT 'BAR' NOT NULL,
	"busy_button_style" "busy_button_style" DEFAULT 'LABEL' NOT NULL,
	"spinner_style" "spinner_style" DEFAULT 'BRAILLE' NOT NULL,
	"button_shape" "button_shape" DEFAULT 'ROUNDED' NOT NULL,
	"footer_layout" "footer_layout" DEFAULT 'COLUMNS' NOT NULL,
	"footer_background" "footer_background" DEFAULT 'BRAND_PRIMARY' NOT NULL,
	"footer_surface" "footer_surface" DEFAULT 'FULL_WIDTH' NOT NULL,
	"cookie_settings_button" "cookie_settings_button" DEFAULT 'HIDDEN' NOT NULL,
	"brand_name" text,
	"logo_asset_url" text,
	"logo_dark_asset_url" text,
	"favicon_asset_url" text,
	"button_color" text,
	"button_color_dark" text,
	"voice_overrides" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"look_saved_at" timestamp,
	"voice_saved_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "site_config_tenant_id_unique" UNIQUE("tenant_id")
);
--> statement-breakpoint
CREATE TABLE "stripe_prices" (
	"lookup_key" text NOT NULL,
	"currency" text NOT NULL,
	"unit_amount" integer NOT NULL,
	"stripe_price_id" text NOT NULL,
	"stripe_product_id" text NOT NULL,
	"updated_at" timestamp NOT NULL,
	CONSTRAINT "stripe_prices_lookup_key_currency_pk" PRIMARY KEY("lookup_key","currency")
);
--> statement-breakpoint
CREATE TABLE "stripe_promotion_codes" (
	"promotion_code_id" text PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"percent_off" double precision,
	"amount_off_by_currency" jsonb,
	"duration" text NOT NULL,
	"duration_in_months" integer,
	"applies_to_product_ids" text[],
	"expires_at" timestamp,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "stripe_webhook_events" (
	"event_id" text PRIMARY KEY NOT NULL,
	"handled_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "subscribers" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" uuid NOT NULL,
	"email_encrypted" text NOT NULL,
	"email_index" text NOT NULL,
	"email_exact_index" text,
	"status" text DEFAULT 'PENDING' NOT NULL,
	"confirmation_token_hash" text NOT NULL,
	"subscribed_at" timestamp DEFAULT now() NOT NULL,
	"confirmed_at" timestamp,
	"confirmation_sent_at" timestamp,
	CONSTRAINT "subscribers_confirmation_token_hash_unique" UNIQUE("confirmation_token_hash"),
	CONSTRAINT "subscribers_tenant_id_email_exact_index_unique" UNIQUE("tenant_id","email_exact_index")
);
--> statement-breakpoint
CREATE TABLE "takeaway_generation_counts" (
	"tenant_id" uuid NOT NULL,
	"month" date NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "takeaway_generation_counts_tenant_id_month_pk" PRIMARY KEY("tenant_id","month")
);
--> statement-breakpoint
CREATE TABLE "tenant_analytics" (
	"tenant_id" uuid PRIMARY KEY NOT NULL,
	"provider" text NOT NULL,
	"analytics_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tenant_domains" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"domain" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "tenant_domains_domain_unique" UNIQUE("domain")
);
--> statement-breakpoint
CREATE TABLE "tenant_entitlement_grants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"key" text NOT NULL,
	"value" integer,
	"note" text,
	"granted_by" uuid,
	"granted_at" timestamp DEFAULT now() NOT NULL,
	"expires_at" timestamp,
	"revoked_at" timestamp,
	"revoked_by" uuid
);
--> statement-breakpoint
CREATE TABLE "tenant_oauth_credentials" (
	"tenant_id" uuid NOT NULL,
	"provider" text NOT NULL,
	"client_id" text NOT NULL,
	"client_secret_encrypted" text NOT NULL,
	"callback_domain" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "tenant_oauth_credentials_tenant_id_provider_pk" PRIMARY KEY("tenant_id","provider")
);
--> statement-breakpoint
CREATE TABLE "tenant_suspensions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reference" text DEFAULT 'SUS-' || lpad(nextval('tenant_suspension_reference_seq')::text, 6, '0') NOT NULL,
	"tenant_id" uuid NOT NULL,
	"category" text NOT NULL,
	"description" text NOT NULL,
	"suspended_by" uuid,
	"suspended_at" timestamp DEFAULT now() NOT NULL,
	"lifted_at" timestamp,
	"lifted_by" uuid,
	"owner_block_id" uuid,
	CONSTRAINT "tenant_suspensions_reference_unique" UNIQUE("reference"),
	CONSTRAINT "tenant_suspensions_owner_block_id_unique" UNIQUE("owner_block_id")
);
--> statement-breakpoint
CREATE TABLE "tenants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"primary_domain" text NOT NULL,
	"sanity_project_id" text,
	"sanity_dataset" text,
	"sanity_read_token_encrypted" text,
	"sanity_write_token_encrypted" text,
	"sanity_management_token_encrypted" text,
	"sanity_management_robot_id" text,
	"revalidate_webhook_secret_encrypted" text,
	"locale" "locale_code" NOT NULL,
	"additional_locales" "locale_code"[] DEFAULT '{}' NOT NULL,
	"plan" "tenant_plan" NOT NULL,
	"downgraded_from_plan" "tenant_plan",
	"status" "tenant_status" NOT NULL,
	"status_before_hold" "tenant_status",
	"provisioning_status" text,
	"provisioning_steps" jsonb,
	"last_notified_owner_elevation_outcome" text,
	"seeded_at" timestamp,
	"webhook_created_at" timestamp,
	"deprovisioned_at" timestamp,
	"deprovisioning_steps" jsonb,
	"site_type" "site_type",
	"site_template_version" integer,
	"self_serve_owner_email_index" text,
	"created_from_platform" boolean DEFAULT false NOT NULL,
	"owner_sanity_invite_id" text,
	"owner_invite_sent_at" timestamp,
	"owner_invite_accepted_at" timestamp,
	"owner_sanity_user_id" text,
	"owner_login_provider" text,
	"owner_sanity_role" text,
	"owner_invite_heads_up_sent_at" timestamp,
	"owner_invite_nudge_sent_at" timestamp,
	"owner_site_ready_sent_at" timestamp,
	"unsent_reinvite_former_owner_email_encrypted" text,
	"last_activity_at" timestamp DEFAULT now() NOT NULL,
	"inactivity_warned_at" timestamp,
	"suspended_at" timestamp,
	"deletion_notified_at" timestamp,
	"suspension_reason" text,
	"stripe_customer_id" text,
	"stripe_subscription_id" text,
	"stripe_promotion_code" text,
	"subscriber_band_ceiling" integer,
	"billing_interval" text,
	"billing_currency" text,
	"trial_ends_at" timestamp,
	"downgrade_grace_started_at" timestamp,
	"grace_started_email_sent_at" timestamp,
	"grace_halfway_email_sent_at" timestamp,
	"grace_ending_email_sent_at" timestamp,
	"content_migration_failed_at" timestamp,
	"first_post_published_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "tenants_sanity_project_id_unique" UNIQUE("sanity_project_id"),
	CONSTRAINT "tenants_stripe_customer_id_unique" UNIQUE("stripe_customer_id"),
	CONSTRAINT "tenants_stripe_subscription_id_unique" UNIQUE("stripe_subscription_id")
);
--> statement-breakpoint
CREATE TABLE "test_email_send_counters" (
	"key" text PRIMARY KEY NOT NULL,
	"window_started_at" timestamp NOT NULL,
	"count" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "admin_invites" ADD CONSTRAINT "admin_invites_invited_by_users_id_fk" FOREIGN KEY ("invited_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admins" ADD CONSTRAINT "admins_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admins" ADD CONSTRAINT "admins_granted_by_users_id_fk" FOREIGN KEY ("granted_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blocked_signup_identities" ADD CONSTRAINT "blocked_signup_identities_created_by_admin_id_admins_id_fk" FOREIGN KEY ("created_by_admin_id") REFERENCES "public"."admins"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookmarks" ADD CONSTRAINT "bookmarks_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookmarks" ADD CONSTRAINT "bookmarks_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "custom_domain_claims" ADD CONSTRAINT "custom_domain_claims_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_config" ADD CONSTRAINT "email_config_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_template_logos" ADD CONSTRAINT "email_template_logos_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_templates" ADD CONSTRAINT "email_templates_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_delivery_events" ADD CONSTRAINT "email_delivery_events_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_delivery_outcome_counts" ADD CONSTRAINT "email_delivery_outcome_counts_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_send_counts" ADD CONSTRAINT "email_send_counts_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "findings" ADD CONSTRAINT "findings_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "leads" ADD CONSTRAINT "leads_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "membership_invites" ADD CONSTRAINT "membership_invites_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "memberships" ADD CONSTRAINT "memberships_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "memberships" ADD CONSTRAINT "memberships_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "newsletter_limit_notices" ADD CONSTRAINT "newsletter_limit_notices_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "newsletter_post_sends" ADD CONSTRAINT "newsletter_post_sends_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pinned_tenants" ADD CONSTRAINT "pinned_tenants_admin_id_admins_id_fk" FOREIGN KEY ("admin_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pinned_tenants" ADD CONSTRAINT "pinned_tenants_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "settings_features" ADD CONSTRAINT "settings_features_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "site_config" ADD CONSTRAINT "site_config_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subscribers" ADD CONSTRAINT "subscribers_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "takeaway_generation_counts" ADD CONSTRAINT "takeaway_generation_counts_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tenant_analytics" ADD CONSTRAINT "tenant_analytics_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tenant_domains" ADD CONSTRAINT "tenant_domains_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tenant_entitlement_grants" ADD CONSTRAINT "tenant_entitlement_grants_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tenant_entitlement_grants" ADD CONSTRAINT "tenant_entitlement_grants_granted_by_admins_id_fk" FOREIGN KEY ("granted_by") REFERENCES "public"."admins"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tenant_entitlement_grants" ADD CONSTRAINT "tenant_entitlement_grants_revoked_by_admins_id_fk" FOREIGN KEY ("revoked_by") REFERENCES "public"."admins"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tenant_oauth_credentials" ADD CONSTRAINT "tenant_oauth_credentials_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tenant_suspensions" ADD CONSTRAINT "tenant_suspensions_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tenant_suspensions" ADD CONSTRAINT "tenant_suspensions_suspended_by_admins_id_fk" FOREIGN KEY ("suspended_by") REFERENCES "public"."admins"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tenant_suspensions" ADD CONSTRAINT "tenant_suspensions_lifted_by_admins_id_fk" FOREIGN KEY ("lifted_by") REFERENCES "public"."admins"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tenant_suspensions" ADD CONSTRAINT "tenant_suspensions_owner_block_id_blocked_signup_identities_id_fk" FOREIGN KEY ("owner_block_id") REFERENCES "public"."blocked_signup_identities"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "admin_invites_email_index_idx" ON "admin_invites" USING btree ("email_index");--> statement-breakpoint
CREATE INDEX "audit_events_target_idx" ON "audit_events" USING btree ("target_type","target_id");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_index_idx" ON "users" USING btree ("emailIndex");--> statement-breakpoint
CREATE INDEX "findings_tenant_idx" ON "findings" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "findings_status_idx" ON "findings" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "findings_open_dedupe_key_idx" ON "findings" USING btree ("dedupe_key") WHERE "findings"."status" = 'OPEN';--> statement-breakpoint
CREATE INDEX "leads_tenant_created_at_idx" ON "leads" USING btree ("tenant_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "membership_invites_email_index_idx" ON "membership_invites" USING btree ("email_index");--> statement-breakpoint
CREATE INDEX "pinned_tenants_tenant_id_idx" ON "pinned_tenants" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "stripe_prices_stripe_price_id_idx" ON "stripe_prices" USING btree ("stripe_price_id");--> statement-breakpoint
CREATE INDEX "stripe_promotion_codes_code_idx" ON "stripe_promotion_codes" USING btree ("code");--> statement-breakpoint
CREATE INDEX "subscribers_tenant_email_index_idx" ON "subscribers" USING btree ("tenant_id","email_index");--> statement-breakpoint
CREATE INDEX "subscribers_tenant_status_id_idx" ON "subscribers" USING btree ("tenant_id","status","id");--> statement-breakpoint
CREATE INDEX "subscribers_tenant_status_confirmed_at_id_idx" ON "subscribers" USING btree ("tenant_id","status","confirmed_at","id");--> statement-breakpoint
CREATE UNIQUE INDEX "tenant_entitlement_grants_open_idx" ON "tenant_entitlement_grants" USING btree ("tenant_id","kind","key") WHERE "tenant_entitlement_grants"."revoked_at" is null;--> statement-breakpoint
CREATE UNIQUE INDEX "tenant_suspensions_open_tenant_idx" ON "tenant_suspensions" USING btree ("tenant_id") WHERE "tenant_suspensions"."lifted_at" is null;--> statement-breakpoint
CREATE UNIQUE INDEX "tenants_self_serve_free_owner_idx" ON "tenants" USING btree ("self_serve_owner_email_index") WHERE "tenants"."self_serve_owner_email_index" is not null and "tenants"."status" <> 'ARCHIVED';
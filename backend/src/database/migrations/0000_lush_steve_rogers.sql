CREATE TABLE "owner" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"password_hash" text NOT NULL,
	"last_login_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "owner_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" uuid NOT NULL,
	"token_hash" text NOT NULL,
	"user_agent" text,
	"ip_hash" text,
	"expires_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "templates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"name_bn" text NOT NULL,
	"category" text NOT NULL,
	"tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"description" text NOT NULL,
	"description_bn" text NOT NULL,
	"supported_languages" jsonb DEFAULT '["en","bn","bilingual"]'::jsonb NOT NULL,
	"is_favorite" boolean DEFAULT false NOT NULL,
	"is_featured" boolean DEFAULT false NOT NULL,
	"thumbnail_style" jsonb NOT NULL,
	"default_content" jsonb NOT NULL,
	"default_design" jsonb NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "music_tracks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"artist" text DEFAULT 'Unknown Artist' NOT NULL,
	"category" text NOT NULL,
	"source" text DEFAULT 'upload' NOT NULL,
	"audio_url" text NOT NULL,
	"storage_key" text,
	"storage_provider" text DEFAULT 'library' NOT NULL,
	"duration_seconds" integer DEFAULT 0 NOT NULL,
	"file_size_bytes" integer,
	"mime_type" text DEFAULT 'audio/mpeg' NOT NULL,
	"license" text DEFAULT 'Personal Uploaded Track' NOT NULL,
	"attribution" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "invitations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"template_id" uuid,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"language_mode" text DEFAULT 'bilingual' NOT NULL,
	"event_category" text DEFAULT 'Wedding' NOT NULL,
	"event_date" text,
	"event_time" text,
	"cover_image_url" text,
	"content" jsonb NOT NULL,
	"design" jsonb NOT NULL,
	"music_track_id" uuid,
	"music_settings" jsonb DEFAULT '{"enabled":false,"volume":0.65,"autoplay":true,"showPlayer":true}'::jsonb NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"published_at" timestamp with time zone,
	"archived_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "invitation_media" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"invitation_id" uuid,
	"role" text DEFAULT 'gallery' NOT NULL,
	"url" text NOT NULL,
	"storage_key" text NOT NULL,
	"storage_provider" text NOT NULL,
	"original_filename" text NOT NULL,
	"mime_type" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"width" integer,
	"height" integer,
	"focal_point" jsonb DEFAULT '{"x":50,"y":50,"zoom":1}'::jsonb NOT NULL,
	"caption_en" text,
	"caption_bn" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "invitation_views" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"invitation_id" uuid NOT NULL,
	"visitor_hash" text NOT NULL,
	"referrer" text,
	"device_type" text DEFAULT 'desktop' NOT NULL,
	"viewed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rsvp_responses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"invitation_id" uuid NOT NULL,
	"guest_name" text NOT NULL,
	"phone" text,
	"attendance" text NOT NULL,
	"guest_count" integer DEFAULT 1 NOT NULL,
	"message" text,
	"ip_hash" text,
	"user_agent" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "app_settings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"studio_name" text DEFAULT 'Nimonton Studio' NOT NULL,
	"default_language" text DEFAULT 'bilingual' NOT NULL,
	"default_music_volume" real DEFAULT 0.65 NOT NULL,
	"owner_display_name" text DEFAULT 'Studio Owner' NOT NULL,
	"contact_email" text,
	"seo_default_description" text DEFAULT 'Bespoke Bengali & English digital invitations crafted in Nimonton Studio.' NOT NULL,
	"rsvp_notifications_enabled" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "owner_sessions" ADD CONSTRAINT "owner_sessions_owner_id_owner_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."owner"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invitations" ADD CONSTRAINT "invitations_template_id_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."templates"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invitations" ADD CONSTRAINT "invitations_music_track_id_music_tracks_id_fk" FOREIGN KEY ("music_track_id") REFERENCES "public"."music_tracks"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invitation_media" ADD CONSTRAINT "invitation_media_invitation_id_invitations_id_fk" FOREIGN KEY ("invitation_id") REFERENCES "public"."invitations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invitation_views" ADD CONSTRAINT "invitation_views_invitation_id_invitations_id_fk" FOREIGN KEY ("invitation_id") REFERENCES "public"."invitations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rsvp_responses" ADD CONSTRAINT "rsvp_responses_invitation_id_invitations_id_fk" FOREIGN KEY ("invitation_id") REFERENCES "public"."invitations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "owner_email_unique" ON "owner" USING btree ("email");--> statement-breakpoint
CREATE UNIQUE INDEX "owner_sessions_token_hash_unique" ON "owner_sessions" USING btree ("token_hash");--> statement-breakpoint
CREATE UNIQUE INDEX "templates_slug_unique" ON "templates" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "templates_category_idx" ON "templates" USING btree ("category");--> statement-breakpoint
CREATE INDEX "templates_favorite_idx" ON "templates" USING btree ("is_favorite");--> statement-breakpoint
CREATE INDEX "music_tracks_category_idx" ON "music_tracks" USING btree ("category");--> statement-breakpoint
CREATE INDEX "music_tracks_source_idx" ON "music_tracks" USING btree ("source");--> statement-breakpoint
CREATE UNIQUE INDEX "invitations_slug_unique" ON "invitations" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "invitations_status_idx" ON "invitations" USING btree ("status");--> statement-breakpoint
CREATE INDEX "invitations_updated_at_idx" ON "invitations" USING btree ("updated_at");--> statement-breakpoint
CREATE INDEX "invitation_media_invitation_id_idx" ON "invitation_media" USING btree ("invitation_id");--> statement-breakpoint
CREATE INDEX "invitation_media_role_idx" ON "invitation_media" USING btree ("role");--> statement-breakpoint
CREATE INDEX "invitation_views_invitation_id_idx" ON "invitation_views" USING btree ("invitation_id");--> statement-breakpoint
CREATE INDEX "invitation_views_visitor_hash_idx" ON "invitation_views" USING btree ("visitor_hash");--> statement-breakpoint
CREATE INDEX "invitation_views_viewed_at_idx" ON "invitation_views" USING btree ("viewed_at");--> statement-breakpoint
CREATE INDEX "rsvp_responses_invitation_id_idx" ON "rsvp_responses" USING btree ("invitation_id");--> statement-breakpoint
CREATE INDEX "rsvp_responses_attendance_idx" ON "rsvp_responses" USING btree ("attendance");--> statement-breakpoint
CREATE INDEX "rsvp_responses_created_at_idx" ON "rsvp_responses" USING btree ("created_at");
ALTER TABLE "owner" ADD COLUMN IF NOT EXISTS "phone" text;
--> statement-breakpoint
ALTER TABLE "owner" ADD COLUMN IF NOT EXISTS "role" text DEFAULT 'user' NOT NULL;
--> statement-breakpoint
UPDATE "owner" SET "role" = 'admin' WHERE "id" = (SELECT "id" FROM "owner" ORDER BY "created_at" ASC LIMIT 1);
--> statement-breakpoint
ALTER TABLE "invitations" ADD COLUMN IF NOT EXISTS "owner_id" uuid;
--> statement-breakpoint
ALTER TABLE "invitations" ADD COLUMN IF NOT EXISTS "payment_status" text DEFAULT 'unpaid' NOT NULL;
--> statement-breakpoint
ALTER TABLE "invitations" ADD COLUMN IF NOT EXISTS "payment_amount_bdt" integer DEFAULT 600 NOT NULL;
--> statement-breakpoint
ALTER TABLE "invitations" ADD COLUMN IF NOT EXISTS "payment_ref" text;
--> statement-breakpoint
ALTER TABLE "invitations" ADD COLUMN IF NOT EXISTS "payment_note" text;
--> statement-breakpoint
ALTER TABLE "invitations" ADD COLUMN IF NOT EXISTS "paid_at" timestamp with time zone;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "invitations" ADD CONSTRAINT "invitations_owner_id_owner_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."owner"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
UPDATE "invitations" SET "owner_id" = (SELECT "id" FROM "owner" WHERE "role" = 'admin' ORDER BY "created_at" ASC LIMIT 1), "payment_status" = 'paid', "paid_at" = COALESCE("paid_at", NOW()) WHERE "owner_id" IS NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "invitations_owner_id_idx" ON "invitations" USING btree ("owner_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "invitations_payment_status_idx" ON "invitations" USING btree ("payment_status");

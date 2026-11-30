ALTER TABLE "sessions" ADD COLUMN "absolute_expires_at" timestamp with time zone;--> statement-breakpoint
UPDATE "sessions" SET "absolute_expires_at" = "created_at" + interval '90 days';--> statement-breakpoint
ALTER TABLE "sessions" ALTER COLUMN "absolute_expires_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "terms_accepted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "terms_version" text;--> statement-breakpoint
UPDATE "users" SET "terms_accepted_at" = "created_at", "terms_version" = 'pre-consent-tracking';--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "terms_accepted_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "terms_version" SET NOT NULL;

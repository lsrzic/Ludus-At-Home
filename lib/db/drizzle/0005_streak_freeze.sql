ALTER TABLE "profiles" ADD COLUMN "streak_freeze_balance" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "streak_frozen_dates" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "last_freeze_accrual_date" date;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "freeze_since" date;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "freeze_first_use_shown" boolean DEFAULT false NOT NULL;
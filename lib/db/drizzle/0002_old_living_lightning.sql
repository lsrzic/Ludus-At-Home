CREATE TABLE "exercises" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"category" text NOT NULL,
	"pattern" text NOT NULL,
	"equipment" text[] DEFAULT '{}' NOT NULL,
	"difficulty" integer NOT NULL,
	"is_compound" boolean DEFAULT false NOT NULL,
	"reps" jsonb NOT NULL,
	"image_url" text,
	"scaler" text,
	"clubba_tags" text[] DEFAULT '{}' NOT NULL,
	"cues" text[] DEFAULT '{}' NOT NULL,
	"regressions" text[] DEFAULT '{}' NOT NULL,
	"alternatives" text[] DEFAULT '{}' NOT NULL,
	"created_by" uuid,
	"is_system" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "role" text DEFAULT 'member' NOT NULL;--> statement-breakpoint
ALTER TABLE "exercises" ADD CONSTRAINT "exercises_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
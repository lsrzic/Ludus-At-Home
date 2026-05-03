CREATE TABLE "workout_sets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" uuid NOT NULL,
	"scope" text NOT NULL,
	"name" text NOT NULL,
	"outcome" text NOT NULL,
	"level" text NOT NULL,
	"format" text DEFAULT 'tabata' NOT NULL,
	"work_seconds" integer DEFAULT 20 NOT NULL,
	"rest_seconds" integer DEFAULT 10 NOT NULL,
	"total_rounds" integer DEFAULT 8 NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "workout_set_rounds" (
	"id" serial PRIMARY KEY NOT NULL,
	"set_id" uuid NOT NULL,
	"round_number" integer NOT NULL,
	"exercise_id" text NOT NULL,
	"prescribed_reps" integer,
	"prescribed_unit" text,
	"cues" text[] DEFAULT '{}' NOT NULL,
	"regressions" text[] DEFAULT '{}' NOT NULL,
	"alternatives" text[] DEFAULT '{}' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "injuries" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "injury_notes" text;--> statement-breakpoint
ALTER TABLE "workout_sets" ADD CONSTRAINT "workout_sets_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workout_set_rounds" ADD CONSTRAINT "workout_set_rounds_set_id_workout_sets_id_fk" FOREIGN KEY ("set_id") REFERENCES "public"."workout_sets"("id") ON DELETE cascade ON UPDATE no action;
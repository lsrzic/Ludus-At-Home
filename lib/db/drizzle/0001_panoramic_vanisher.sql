CREATE TABLE "subscriptions" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"entitlement" text DEFAULT 'pro' NOT NULL,
	"status" text NOT NULL,
	"product_id" text,
	"store" text,
	"revenuecat_customer_id" text,
	"original_purchase_at" timestamp with time zone,
	"trial_end_at" timestamp with time zone,
	"current_period_end_at" timestamp with time zone,
	"will_renew" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
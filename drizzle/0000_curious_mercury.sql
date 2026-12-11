CREATE TYPE "public"."card_design" AS ENUM('obsidian', 'silver', 'graphite', 'pearl');--> statement-breakpoint
CREATE TYPE "public"."delivery_method" AS ENUM('email', 'physical');--> statement-breakpoint
CREATE TABLE "gift_codes" (
	"id" uuid PRIMARY KEY NOT NULL,
	"code" varchar(16) NOT NULL,
	"balance" double precision NOT NULL,
	"email" varchar(160) DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "gift_submissions" (
	"id" uuid PRIMARY KEY NOT NULL,
	"design" "card_design" NOT NULL,
	"amount" integer NOT NULL,
	"delivery" "delivery_method" NOT NULL,
	"recipient_name" text NOT NULL,
	"recipient_email" varchar(160) NOT NULL,
	"sender_name" text NOT NULL,
	"message" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

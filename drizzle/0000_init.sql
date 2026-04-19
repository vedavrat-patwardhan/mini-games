CREATE TABLE "scores" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"game_slug" text NOT NULL,
	"score" integer NOT NULL,
	"player_name" text NOT NULL,
	"mode" text NOT NULL,
	"seed" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "scores_game_created_idx" ON "scores" USING btree ("game_slug","created_at");
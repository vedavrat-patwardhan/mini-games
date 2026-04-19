import {
  doublePrecision,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const scores = pgTable(
  "scores",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    gameSlug: text("game_slug").notNull(),
    score: doublePrecision("score").notNull(),
    playerName: text("player_name").notNull(),
    mode: text("mode").notNull(),
    seed: text("seed"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("scores_game_created_idx").on(table.gameSlug, table.createdAt),
  ],
);

export type ScoreRow = typeof scores.$inferSelect;

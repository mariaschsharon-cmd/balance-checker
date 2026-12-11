import {
  doublePrecision,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const cardDesign = pgEnum("card_design", [
  "obsidian",
  "silver",
  "graphite",
  "pearl",
]);

export const deliveryMethod = pgEnum("delivery_method", ["email", "physical"]);

export const giftSubmissions = pgTable("gift_submissions", {
  id: uuid("id").primaryKey(),
  design: cardDesign("design").notNull(),
  amount: integer("amount").notNull(),
  delivery: deliveryMethod("delivery").notNull(),
  recipientName: text("recipient_name").notNull(),
  recipientEmail: varchar("recipient_email", { length: 160 }).notNull(),
  senderName: text("sender_name").notNull(),
  message: text("message").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
});

export const giftCodes = pgTable("gift_codes", {
  id: uuid("id").primaryKey(),
  code: varchar("code", { length: 16 }).notNull(),
  balance: doublePrecision("balance").notNull(),
  email: varchar("email", { length: 160 }).notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
});

import { sql } from "drizzle-orm";
import { pgTable, varchar, text, integer, timestamp, jsonb, boolean, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./auth";

export const relationshipGoals = ['minimal', 'casual', 'regular', 'close', 'priority'] as const;
export type RelationshipGoal = typeof relationshipGoals[number];

export const eventTypes = ['birthday', 'anniversary', 'meeting', 'reminder', 'custom'] as const;
export type EventType = typeof eventTypes[number];

export const notificationPriorities = ['high', 'medium', 'low'] as const;
export type NotificationPriority = typeof notificationPriorities[number];

export const relationshipGroups = pgTable("relationship_groups", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 50 }).notNull(),
  color: varchar("color", { length: 50 }).notNull(),
  percent: integer("percent").notNull().default(0),
  satisfaction: integer("satisfaction").notNull().default(50),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const subCategories = pgTable("sub_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  groupId: varchar("group_id").notNull().references(() => relationshipGroups.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 50 }).notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const people = pgTable("people", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  groupId: varchar("group_id").notNull().references(() => relationshipGroups.id, { onDelete: "cascade" }),
  subCategoryId: varchar("sub_category_id").references(() => subCategories.id, { onDelete: "set null" }),
  name: varchar("name", { length: 100 }).notNull(),
  role: varchar("role", { length: 100 }),
  image: text("image"),
  age: integer("age"),
  satisfaction: integer("satisfaction").notNull().default(50),
  lastContact: integer("last_contact").default(0),
  goal: varchar("goal", { length: 20 }).$type<RelationshipGoal>().default('casual'),
  mbtiUserInput: varchar("mbti_user_input", { length: 4 }),
  mbtiClaimed: varchar("mbti_claimed", { length: 4 }),
  mbtiAiAnalyzed: varchar("mbti_ai_analyzed", { length: 4 }),
  mbtiAiConfidence: integer("mbti_ai_confidence"),
  insightTitle: text("insight_title"),
  insightDescription: text("insight_description"),
  insightSource: text("insight_source"),
  insightActivities: text("insight_activities").array(),
  insightTips: text("insight_tips").array(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const events = pgTable("events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  personId: varchar("person_id").references(() => people.id, { onDelete: "cascade" }),
  groupId: varchar("group_id").references(() => relationshipGroups.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 20 }).$type<EventType>().notNull().default('custom'),
  title: varchar("title", { length: 200 }).notNull(),
  date: timestamp("date").notNull(),
  note: text("note"),
  isRecurring: boolean("is_recurring").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  groupId: varchar("group_id").references(() => relationshipGroups.id, { onDelete: "set null" }),
  personId: varchar("person_id").references(() => people.id, { onDelete: "set null" }),
  icon: varchar("icon", { length: 50 }).notNull().default('bell'),
  message: text("message").notNull(),
  cta: varchar("cta", { length: 100 }),
  ctaAction: varchar("cta_action", { length: 50 }),
  priority: varchar("priority", { length: 10 }).$type<NotificationPriority>().notNull().default('medium'),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userProfiles = pgTable("user_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  nickname: varchar("nickname", { length: 50 }),
  onboardingCompleted: boolean("onboarding_completed").default(false),
  onboardingData: jsonb("onboarding_data"),
  settings: jsonb("settings"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const chatMessageRoles = ['user', 'assistant'] as const;
export type ChatMessageRole = typeof chatMessageRoles[number];

export const coachChatSessions = pgTable("coach_chat_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  personId: varchar("person_id").references(() => people.id, { onDelete: "set null" }),
  groupId: varchar("group_id").references(() => relationshipGroups.id, { onDelete: "set null" }),
  preview: varchar("preview", { length: 100 }),
  starred: boolean("starred").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const coachChatMessages = pgTable("coach_chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().references(() => coachChatSessions.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: varchar("role", { length: 20 }).$type<ChatMessageRole>().notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertRelationshipGroupSchema = createInsertSchema(relationshipGroups).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSubCategorySchema = createInsertSchema(subCategories).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPersonSchema = createInsertSchema(people).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertRelationshipGroup = z.infer<typeof insertRelationshipGroupSchema>;
export type RelationshipGroup = typeof relationshipGroups.$inferSelect;

export type InsertSubCategory = z.infer<typeof insertSubCategorySchema>;
export type SubCategory = typeof subCategories.$inferSelect;

export type InsertPerson = z.infer<typeof insertPersonSchema>;
export type Person = typeof people.$inferSelect;

export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Event = typeof events.$inferSelect;

export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;

export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type UserProfile = typeof userProfiles.$inferSelect;

export const insertCoachChatSessionSchema = createInsertSchema(coachChatSessions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCoachChatMessageSchema = createInsertSchema(coachChatMessages).omit({
  id: true,
  createdAt: true,
});

export type InsertCoachChatSession = z.infer<typeof insertCoachChatSessionSchema>;
export type CoachChatSession = typeof coachChatSessions.$inferSelect;

export type InsertCoachChatMessage = z.infer<typeof insertCoachChatMessageSchema>;
export type CoachChatMessage = typeof coachChatMessages.$inferSelect;

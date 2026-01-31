import { sql } from "drizzle-orm";
import { pgTable, varchar, text, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Persona table - stores AI-analyzed personality data for each relationship
export const personas = pgTable("personas", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(), // The user who owns this persona
  personId: varchar("person_id").notNull(), // The person this persona is about (from demo data)
  personName: varchar("person_name").notNull(),
  
  // AI-analyzed MBTI
  mbtiAnalyzed: varchar("mbti_analyzed", { length: 4 }),
  mbtiConfidence: integer("mbti_confidence"),
  
  // Communication style preferences
  communicationStyle: text("communication_style"),
  preferredTopics: text("preferred_topics").array(),
  avoidTopics: text("avoid_topics").array(),
  
  // Relationship insights from AI
  relationshipInsights: text("relationship_insights"),
  improvementSuggestions: text("improvement_suggestions"),
  
  // Chat history with AI about this person (for context)
  chatHistory: jsonb("chat_history").$type<ChatMessage[]>(),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

// Zod schemas
export const insertPersonaSchema = createInsertSchema(personas).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertPersona = z.infer<typeof insertPersonaSchema>;
export type Persona = typeof personas.$inferSelect;

// AI Chat request/response types
export interface PersonaAIChatRequest {
  personId: string;
  personName: string;
  message: string;
  personContext: {
    category: string;
    relationship: string;
    satisfaction: number;
    lastContact: number;
    mbti?: {
      userInput?: string;
      claimed?: string;
      aiAnalyzed?: string;
    };
  };
  history: ChatMessage[];
}

export interface PersonaAIChatResponse {
  reply: string;
  insights?: {
    mbtiSuggestion?: string;
    mbtiConfidence?: number;
    communicationTip?: string;
  };
}

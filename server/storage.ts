// Storage interface - using auth storage from Replit integration
// Additional app-specific storage operations can be added here

import { db } from "./db";
import { personas, type InsertPersona, type Persona, type ChatMessage } from "@shared/schema";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // Persona storage methods
  getPersona(userId: string, personId: string): Promise<Persona | null>;
  upsertPersona(data: InsertPersona): Promise<Persona>;
  updatePersonaChatHistory(userId: string, personId: string, history: ChatMessage[]): Promise<void>;
  updatePersonaInsights(userId: string, personId: string, insights: Partial<InsertPersona>): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getPersona(userId: string, personId: string): Promise<Persona | null> {
    const result = await db
      .select()
      .from(personas)
      .where(and(eq(personas.userId, userId), eq(personas.personId, personId)))
      .limit(1);
    return result[0] || null;
  }

  async upsertPersona(data: InsertPersona): Promise<Persona> {
    const existing = await this.getPersona(data.userId, data.personId);
    
    if (existing) {
      const updated = await db
        .update(personas)
        .set({ 
          personName: data.personName,
          mbtiAnalyzed: data.mbtiAnalyzed,
          mbtiConfidence: data.mbtiConfidence,
          communicationStyle: data.communicationStyle,
          preferredTopics: data.preferredTopics,
          avoidTopics: data.avoidTopics,
          relationshipInsights: data.relationshipInsights,
          improvementSuggestions: data.improvementSuggestions,
          chatHistory: data.chatHistory,
          updatedAt: new Date(),
        })
        .where(eq(personas.id, existing.id))
        .returning();
      return updated[0];
    }
    
    const inserted = await db.insert(personas).values(data).returning();
    return inserted[0];
  }

  async updatePersonaChatHistory(userId: string, personId: string, history: ChatMessage[]): Promise<void> {
    const existing = await this.getPersona(userId, personId);
    if (existing) {
      await db
        .update(personas)
        .set({ chatHistory: history, updatedAt: new Date() })
        .where(eq(personas.id, existing.id));
    }
  }

  async updatePersonaInsights(userId: string, personId: string, insights: Partial<InsertPersona>): Promise<void> {
    const existing = await this.getPersona(userId, personId);
    if (existing) {
      await db
        .update(personas)
        .set({ 
          mbtiAnalyzed: insights.mbtiAnalyzed,
          mbtiConfidence: insights.mbtiConfidence,
          communicationStyle: insights.communicationStyle,
          relationshipInsights: insights.relationshipInsights,
          improvementSuggestions: insights.improvementSuggestions,
          updatedAt: new Date(),
        })
        .where(eq(personas.id, existing.id));
    }
  }
}

// Fallback in-memory storage for when database is not available
export class MemStorage implements IStorage {
  private personas: Map<string, Persona> = new Map();

  private getKey(userId: string, personId: string): string {
    return `${userId}:${personId}`;
  }

  async getPersona(userId: string, personId: string): Promise<Persona | null> {
    return this.personas.get(this.getKey(userId, personId)) || null;
  }

  async upsertPersona(data: InsertPersona): Promise<Persona> {
    const key = this.getKey(data.userId, data.personId);
    const existing = this.personas.get(key);
    
    const persona: Persona = {
      id: existing?.id || crypto.randomUUID(),
      userId: data.userId,
      personId: data.personId,
      personName: data.personName,
      mbtiAnalyzed: data.mbtiAnalyzed || null,
      mbtiConfidence: data.mbtiConfidence || null,
      communicationStyle: data.communicationStyle || null,
      preferredTopics: data.preferredTopics || null,
      avoidTopics: data.avoidTopics || null,
      relationshipInsights: data.relationshipInsights || null,
      improvementSuggestions: data.improvementSuggestions || null,
      chatHistory: data.chatHistory || null,
      createdAt: existing?.createdAt || new Date(),
      updatedAt: new Date(),
    };
    
    this.personas.set(key, persona);
    return persona;
  }

  async updatePersonaChatHistory(userId: string, personId: string, history: ChatMessage[]): Promise<void> {
    const key = this.getKey(userId, personId);
    const existing = this.personas.get(key);
    if (existing) {
      existing.chatHistory = history;
      existing.updatedAt = new Date();
    }
  }

  async updatePersonaInsights(userId: string, personId: string, insights: Partial<InsertPersona>): Promise<void> {
    const key = this.getKey(userId, personId);
    const existing = this.personas.get(key);
    if (existing) {
      if (insights.mbtiAnalyzed) existing.mbtiAnalyzed = insights.mbtiAnalyzed;
      if (insights.mbtiConfidence) existing.mbtiConfidence = insights.mbtiConfidence;
      if (insights.communicationStyle) existing.communicationStyle = insights.communicationStyle;
      if (insights.relationshipInsights) existing.relationshipInsights = insights.relationshipInsights;
      if (insights.improvementSuggestions) existing.improvementSuggestions = insights.improvementSuggestions;
      existing.updatedAt = new Date();
    }
  }
}

// Use database storage if available, otherwise fallback to memory
export const storage = new DatabaseStorage();

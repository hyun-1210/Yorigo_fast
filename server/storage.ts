import { db } from "./db";
import { eq, and, desc, asc, gte, lte } from "drizzle-orm";
import {
  personas, type InsertPersona, type Persona, type ChatMessage,
  relationshipGroups, type InsertRelationshipGroup, type RelationshipGroup,
  subCategories, type InsertSubCategory, type SubCategory,
  people, type InsertPerson, type Person,
  events, type InsertEvent, type Event,
  notifications, type InsertNotification, type Notification,
  userProfiles, type InsertUserProfile, type UserProfile,
  coachChatSessions, type InsertCoachChatSession, type CoachChatSession,
  coachChatMessages, type InsertCoachChatMessage, type CoachChatMessage,
} from "@shared/schema";

export interface IStorage {
  // Persona storage methods
  getPersona(userId: string, personId: string): Promise<Persona | null>;
  upsertPersona(data: InsertPersona): Promise<Persona>;
  updatePersonaChatHistory(userId: string, personId: string, history: ChatMessage[]): Promise<void>;
  updatePersonaInsights(userId: string, personId: string, insights: Partial<InsertPersona>): Promise<void>;

  // Relationship Groups
  getRelationshipGroups(userId: string): Promise<RelationshipGroup[]>;
  getRelationshipGroup(userId: string, groupId: string): Promise<RelationshipGroup | null>;
  createRelationshipGroup(data: InsertRelationshipGroup): Promise<RelationshipGroup>;
  updateRelationshipGroup(userId: string, groupId: string, data: Partial<InsertRelationshipGroup>): Promise<RelationshipGroup | null>;
  deleteRelationshipGroup(userId: string, groupId: string): Promise<boolean>;

  // Sub Categories
  getSubCategories(userId: string, groupId?: string): Promise<SubCategory[]>;
  getSubCategory(userId: string, subCategoryId: string): Promise<SubCategory | null>;
  createSubCategory(data: InsertSubCategory): Promise<SubCategory>;
  updateSubCategory(userId: string, subCategoryId: string, data: Partial<InsertSubCategory>): Promise<SubCategory | null>;
  deleteSubCategory(userId: string, subCategoryId: string): Promise<boolean>;

  // People
  getPeople(userId: string, groupId?: string, subCategoryId?: string): Promise<Person[]>;
  getPerson(userId: string, personId: string): Promise<Person | null>;
  createPerson(data: InsertPerson): Promise<Person>;
  updatePerson(userId: string, personId: string, data: Partial<InsertPerson>): Promise<Person | null>;
  deletePerson(userId: string, personId: string): Promise<boolean>;

  // Events
  getEvents(userId: string, fromDate?: Date, toDate?: Date): Promise<Event[]>;
  getEvent(userId: string, eventId: string): Promise<Event | null>;
  createEvent(data: InsertEvent): Promise<Event>;
  updateEvent(userId: string, eventId: string, data: Partial<InsertEvent>): Promise<Event | null>;
  deleteEvent(userId: string, eventId: string): Promise<boolean>;

  // Notifications
  getNotifications(userId: string, unreadOnly?: boolean): Promise<Notification[]>;
  createNotification(data: InsertNotification): Promise<Notification>;
  markNotificationRead(userId: string, notificationId: string): Promise<boolean>;
  deleteNotification(userId: string, notificationId: string): Promise<boolean>;

  // User Profile
  getUserProfile(userId: string): Promise<UserProfile | null>;
  upsertUserProfile(data: InsertUserProfile): Promise<UserProfile>;

  // Coach Chat Sessions
  getChatSessions(userId: string): Promise<CoachChatSession[]>;
  getChatSession(userId: string, sessionId: string): Promise<CoachChatSession | null>;
  createChatSession(data: InsertCoachChatSession): Promise<CoachChatSession>;
  updateChatSession(userId: string, sessionId: string, data: Partial<InsertCoachChatSession>): Promise<CoachChatSession | null>;
  deleteChatSession(userId: string, sessionId: string): Promise<boolean>;

  // Coach Chat Messages
  getChatMessages(userId: string, sessionId: string): Promise<CoachChatMessage[]>;
  createChatMessage(data: InsertCoachChatMessage): Promise<CoachChatMessage>;

  // Seed demo data
  seedDemoData(userId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Persona methods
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

  // Relationship Groups
  async getRelationshipGroups(userId: string): Promise<RelationshipGroup[]> {
    return db
      .select()
      .from(relationshipGroups)
      .where(eq(relationshipGroups.userId, userId))
      .orderBy(asc(relationshipGroups.sortOrder));
  }

  async getRelationshipGroup(userId: string, groupId: string): Promise<RelationshipGroup | null> {
    const result = await db
      .select()
      .from(relationshipGroups)
      .where(and(eq(relationshipGroups.userId, userId), eq(relationshipGroups.id, groupId)))
      .limit(1);
    return result[0] || null;
  }

  async createRelationshipGroup(data: InsertRelationshipGroup): Promise<RelationshipGroup> {
    const inserted = await db.insert(relationshipGroups).values(data).returning();
    return inserted[0];
  }

  async updateRelationshipGroup(userId: string, groupId: string, data: Partial<InsertRelationshipGroup>): Promise<RelationshipGroup | null> {
    const updated = await db
      .update(relationshipGroups)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(relationshipGroups.userId, userId), eq(relationshipGroups.id, groupId)))
      .returning();
    return updated[0] || null;
  }

  async deleteRelationshipGroup(userId: string, groupId: string): Promise<boolean> {
    const result = await db
      .delete(relationshipGroups)
      .where(and(eq(relationshipGroups.userId, userId), eq(relationshipGroups.id, groupId)))
      .returning();
    return result.length > 0;
  }

  // Sub Categories
  async getSubCategories(userId: string, groupId?: string): Promise<SubCategory[]> {
    if (groupId) {
      return db
        .select()
        .from(subCategories)
        .where(and(eq(subCategories.userId, userId), eq(subCategories.groupId, groupId)))
        .orderBy(asc(subCategories.sortOrder));
    }
    return db
      .select()
      .from(subCategories)
      .where(eq(subCategories.userId, userId))
      .orderBy(asc(subCategories.sortOrder));
  }

  async getSubCategory(userId: string, subCategoryId: string): Promise<SubCategory | null> {
    const result = await db
      .select()
      .from(subCategories)
      .where(and(eq(subCategories.userId, userId), eq(subCategories.id, subCategoryId)))
      .limit(1);
    return result[0] || null;
  }

  async createSubCategory(data: InsertSubCategory): Promise<SubCategory> {
    const inserted = await db.insert(subCategories).values(data).returning();
    return inserted[0];
  }

  async updateSubCategory(userId: string, subCategoryId: string, data: Partial<InsertSubCategory>): Promise<SubCategory | null> {
    const updated = await db
      .update(subCategories)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(subCategories.userId, userId), eq(subCategories.id, subCategoryId)))
      .returning();
    return updated[0] || null;
  }

  async deleteSubCategory(userId: string, subCategoryId: string): Promise<boolean> {
    const result = await db
      .delete(subCategories)
      .where(and(eq(subCategories.userId, userId), eq(subCategories.id, subCategoryId)))
      .returning();
    return result.length > 0;
  }

  // People
  async getPeople(userId: string, groupId?: string, subCategoryId?: string): Promise<Person[]> {
    if (subCategoryId) {
      return db
        .select()
        .from(people)
        .where(and(eq(people.userId, userId), eq(people.subCategoryId, subCategoryId)))
        .orderBy(asc(people.sortOrder));
    }
    if (groupId) {
      return db
        .select()
        .from(people)
        .where(and(eq(people.userId, userId), eq(people.groupId, groupId)))
        .orderBy(asc(people.sortOrder));
    }
    return db
      .select()
      .from(people)
      .where(eq(people.userId, userId))
      .orderBy(asc(people.sortOrder));
  }

  async getPerson(userId: string, personId: string): Promise<Person | null> {
    const result = await db
      .select()
      .from(people)
      .where(and(eq(people.userId, userId), eq(people.id, personId)))
      .limit(1);
    return result[0] || null;
  }

  async createPerson(data: InsertPerson): Promise<Person> {
    const inserted = await db.insert(people).values(data as typeof people.$inferInsert).returning();
    return inserted[0];
  }

  async updatePerson(userId: string, personId: string, data: Partial<InsertPerson>): Promise<Person | null> {
    const { goal, ...rest } = data;
    const updateData: Record<string, unknown> = { ...rest, updatedAt: new Date() };
    if (goal) updateData.goal = goal;
    
    const updated = await db
      .update(people)
      .set(updateData as Partial<typeof people.$inferInsert>)
      .where(and(eq(people.userId, userId), eq(people.id, personId)))
      .returning();
    return updated[0] || null;
  }

  async deletePerson(userId: string, personId: string): Promise<boolean> {
    const result = await db
      .delete(people)
      .where(and(eq(people.userId, userId), eq(people.id, personId)))
      .returning();
    return result.length > 0;
  }

  // Events
  async getEvents(userId: string, fromDate?: Date, toDate?: Date): Promise<Event[]> {
    let query = db.select().from(events).where(eq(events.userId, userId));
    
    if (fromDate && toDate) {
      return db
        .select()
        .from(events)
        .where(and(
          eq(events.userId, userId),
          gte(events.date, fromDate),
          lte(events.date, toDate)
        ))
        .orderBy(asc(events.date));
    }
    
    return db
      .select()
      .from(events)
      .where(eq(events.userId, userId))
      .orderBy(asc(events.date));
  }

  async getEvent(userId: string, eventId: string): Promise<Event | null> {
    const result = await db
      .select()
      .from(events)
      .where(and(eq(events.userId, userId), eq(events.id, eventId)))
      .limit(1);
    return result[0] || null;
  }

  async createEvent(data: InsertEvent): Promise<Event> {
    const inserted = await db.insert(events).values(data as typeof events.$inferInsert).returning();
    return inserted[0];
  }

  async updateEvent(userId: string, eventId: string, data: Partial<InsertEvent>): Promise<Event | null> {
    const { type, ...rest } = data;
    const updateData: Record<string, unknown> = { ...rest, updatedAt: new Date() };
    if (type) updateData.type = type;
    
    const updated = await db
      .update(events)
      .set(updateData as Partial<typeof events.$inferInsert>)
      .where(and(eq(events.userId, userId), eq(events.id, eventId)))
      .returning();
    return updated[0] || null;
  }

  async deleteEvent(userId: string, eventId: string): Promise<boolean> {
    const result = await db
      .delete(events)
      .where(and(eq(events.userId, userId), eq(events.id, eventId)))
      .returning();
    return result.length > 0;
  }

  // Notifications
  async getNotifications(userId: string, unreadOnly?: boolean): Promise<Notification[]> {
    if (unreadOnly) {
      return db
        .select()
        .from(notifications)
        .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)))
        .orderBy(desc(notifications.createdAt));
    }
    return db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async createNotification(data: InsertNotification): Promise<Notification> {
    const inserted = await db.insert(notifications).values(data as typeof notifications.$inferInsert).returning();
    return inserted[0];
  }

  async markNotificationRead(userId: string, notificationId: string): Promise<boolean> {
    const result = await db
      .update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.userId, userId), eq(notifications.id, notificationId)))
      .returning();
    return result.length > 0;
  }

  async deleteNotification(userId: string, notificationId: string): Promise<boolean> {
    const result = await db
      .delete(notifications)
      .where(and(eq(notifications.userId, userId), eq(notifications.id, notificationId)))
      .returning();
    return result.length > 0;
  }

  // User Profile
  async getUserProfile(userId: string): Promise<UserProfile | null> {
    const result = await db
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.userId, userId))
      .limit(1);
    return result[0] || null;
  }

  async upsertUserProfile(data: InsertUserProfile): Promise<UserProfile> {
    const existing = await this.getUserProfile(data.userId);
    
    if (existing) {
      const updated = await db
        .update(userProfiles)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(userProfiles.id, existing.id))
        .returning();
      return updated[0];
    }
    
    const inserted = await db.insert(userProfiles).values(data).returning();
    return inserted[0];
  }

  // Seed demo data for new users
  async seedDemoData(userId: string): Promise<void> {
    const existingGroups = await this.getRelationshipGroups(userId);
    if (existingGroups.length > 0) return;

    const demoGroups = [
      { name: '가족', color: 'hsl(255, 85%, 65%)', percent: 25, satisfaction: 74, sortOrder: 0 },
      { name: '직장', color: 'hsl(200, 85%, 50%)', percent: 30, satisfaction: 58, sortOrder: 1 },
      { name: '연인', color: 'hsl(340, 85%, 60%)', percent: 15, satisfaction: 42, sortOrder: 2 },
      { name: '친구', color: 'hsl(160, 70%, 45%)', percent: 15, satisfaction: 61, sortOrder: 3 },
      { name: '멘토', color: 'hsl(45, 90%, 55%)', percent: 5, satisfaction: 55, sortOrder: 4 },
      { name: '사회', color: 'hsl(180, 60%, 45%)', percent: 5, satisfaction: 65, sortOrder: 5 },
      { name: '과거', color: 'hsl(0, 0%, 50%)', percent: 5, satisfaction: 40, sortOrder: 6 },
    ];

    const createdGroups: Record<string, string> = {};

    for (const group of demoGroups) {
      const created = await this.createRelationshipGroup({ userId, ...group });
      createdGroups[group.name] = created.id;
    }

    const demoSubCategories = [
      { groupName: '가족', name: '원가족', sortOrder: 0 },
      { groupName: '가족', name: '내 가정', sortOrder: 1 },
      { groupName: '가족', name: '확장가족', sortOrder: 2 },
      { groupName: '직장', name: '현직', sortOrder: 0 },
      { groupName: '직장', name: '전직', sortOrder: 1 },
      { groupName: '직장', name: '외부', sortOrder: 2 },
      { groupName: '연인', name: '현재', sortOrder: 0 },
      { groupName: '친구', name: '절친', sortOrder: 0 },
      { groupName: '친구', name: '학교 친구', sortOrder: 1 },
      { groupName: '친구', name: '취미 친구', sortOrder: 2 },
      { groupName: '멘토', name: '학교', sortOrder: 0 },
      { groupName: '멘토', name: '직장', sortOrder: 1 },
      { groupName: '사회', name: '네트워크', sortOrder: 0 },
      { groupName: '사회', name: '커뮤니티', sortOrder: 1 },
      { groupName: '과거', name: '전 연인', sortOrder: 0 },
      { groupName: '과거', name: '연락 끊긴', sortOrder: 1 },
    ];

    const createdSubCategories: Record<string, string> = {};

    for (const subCat of demoSubCategories) {
      const groupId = createdGroups[subCat.groupName];
      if (groupId) {
        const created = await this.createSubCategory({
          userId,
          groupId,
          name: subCat.name,
          sortOrder: subCat.sortOrder,
        });
        createdSubCategories[`${subCat.groupName}-${subCat.name}`] = created.id;
      }
    }

    const demoPeople = [
      { groupName: '가족', subCatName: '원가족', name: '엄마', role: '어머니', satisfaction: 72, lastContact: 9, goal: 'close' as const, mbtiUserInput: 'ISFJ', mbtiClaimed: 'ESFJ', mbtiAiAnalyzed: 'ISFJ', mbtiAiConfidence: 87 },
      { groupName: '가족', subCatName: '원가족', name: '아빠', role: '아버지', satisfaction: 68, lastContact: 5, goal: 'regular' as const, mbtiUserInput: 'ISTJ', mbtiClaimed: 'ISTJ', mbtiAiAnalyzed: 'INTJ', mbtiAiConfidence: 72 },
      { groupName: '가족', subCatName: '원가족', name: '형', role: '형제', satisfaction: 55, lastContact: 14, goal: 'casual' as const, mbtiUserInput: 'ESTP', mbtiClaimed: 'ESTP', mbtiAiAnalyzed: 'ESTP', mbtiAiConfidence: 88 },
      { groupName: '가족', subCatName: '내 가정', name: '아내', role: '배우자', satisfaction: 85, lastContact: 0, goal: 'priority' as const, mbtiUserInput: 'ENFP', mbtiClaimed: 'ENFP', mbtiAiAnalyzed: 'ENFJ', mbtiAiConfidence: 78 },
      { groupName: '가족', subCatName: '내 가정', name: '아들', role: '자녀', satisfaction: 90, lastContact: 0, goal: 'priority' as const, age: 14, mbtiClaimed: 'INTP', mbtiAiAnalyzed: 'ISTP', mbtiAiConfidence: 65 },
      { groupName: '가족', subCatName: '확장가족', name: '장인어른', role: '장인', satisfaction: 70, lastContact: 30, goal: 'casual' as const, mbtiUserInput: 'ISTJ', mbtiAiAnalyzed: 'ISTJ', mbtiAiConfidence: 75 },
      { groupName: '가족', subCatName: '확장가족', name: '장모님', role: '장모', satisfaction: 75, lastContact: 14, goal: 'regular' as const, mbtiUserInput: 'ESFJ', mbtiClaimed: 'ESFJ', mbtiAiAnalyzed: 'ESFJ', mbtiAiConfidence: 85 },
      { groupName: '직장', subCatName: '현직', name: '김부장님', role: '상사', satisfaction: 62, lastContact: 1, goal: 'regular' as const, mbtiUserInput: 'ENTJ', mbtiAiAnalyzed: 'ESTJ', mbtiAiConfidence: 82 },
      { groupName: '직장', subCatName: '현직', name: '이대리', role: '팀원', satisfaction: 70, lastContact: 0, goal: 'regular' as const, mbtiClaimed: 'ENFP', mbtiAiAnalyzed: 'ESFP', mbtiAiConfidence: 70 },
      { groupName: '직장', subCatName: '현직', name: '박과장', role: '협업', satisfaction: 58, lastContact: 2, goal: 'casual' as const, mbtiUserInput: 'INTJ', mbtiAiAnalyzed: 'ISTJ', mbtiAiConfidence: 68 },
      { groupName: '직장', subCatName: '전직', name: '전 팀장님', role: '전 상사', satisfaction: 55, lastContact: 60, goal: 'minimal' as const, mbtiUserInput: 'ENFJ', mbtiAiAnalyzed: 'ENFJ', mbtiAiConfidence: 80 },
      { groupName: '직장', subCatName: '외부', name: '이사님', role: '클라이언트', satisfaction: 65, lastContact: 7, goal: 'regular' as const, mbtiAiAnalyzed: 'ESTJ', mbtiAiConfidence: 62 },
      { groupName: '연인', subCatName: '현재', name: '수진', role: '여자친구', satisfaction: 42, lastContact: 21, goal: 'close' as const, mbtiUserInput: 'INFP', mbtiClaimed: 'INFJ', mbtiAiAnalyzed: 'INFP', mbtiAiConfidence: 91 },
      { groupName: '친구', subCatName: '절친', name: '민수', role: '베프', satisfaction: 82, lastContact: 7, goal: 'close' as const, mbtiUserInput: 'ENTP', mbtiClaimed: 'ENTP', mbtiAiAnalyzed: 'ENTP', mbtiAiConfidence: 95 },
      { groupName: '친구', subCatName: '학교 친구', name: '지연', role: '대학 동기', satisfaction: 65, lastContact: 12, goal: 'casual' as const, mbtiClaimed: 'INFJ', mbtiAiAnalyzed: 'ISFJ', mbtiAiConfidence: 72 },
      { groupName: '친구', subCatName: '취미 친구', name: '현우', role: '러닝 크루', satisfaction: 48, lastContact: 20, goal: 'regular' as const, mbtiUserInput: 'ISTP', mbtiAiAnalyzed: 'ISTP', mbtiAiConfidence: 88 },
      { groupName: '멘토', subCatName: '학교', name: '교수님', role: '지도교수', satisfaction: 55, lastContact: 30, goal: 'minimal' as const, mbtiUserInput: 'INTP', mbtiAiAnalyzed: 'INTJ', mbtiAiConfidence: 78 },
      { groupName: '멘토', subCatName: '직장', name: '김선배', role: '직장 선배', satisfaction: 60, lastContact: 45, goal: 'casual' as const, mbtiUserInput: 'ESFJ', mbtiAiAnalyzed: 'ENFJ', mbtiAiConfidence: 74 },
      { groupName: '사회', subCatName: '네트워크', name: '박대표', role: '업계 인맥', satisfaction: 60, lastContact: 30, goal: 'casual' as const, mbtiAiAnalyzed: 'ENTJ', mbtiAiConfidence: 70 },
      { groupName: '사회', subCatName: '커뮤니티', name: '독서모임 회장', role: '모임장', satisfaction: 75, lastContact: 7, goal: 'regular' as const, mbtiClaimed: 'ENFJ', mbtiAiAnalyzed: 'ENFJ', mbtiAiConfidence: 90 },
      { groupName: '과거', subCatName: '연락 끊긴', name: '영수', role: '고교 친구', satisfaction: 30, lastContact: 365, goal: 'minimal' as const, mbtiUserInput: 'ESFP', mbtiAiAnalyzed: 'ESFP', mbtiAiConfidence: 65 },
    ];

    const createdPeople: Record<string, string> = {};

    for (const person of demoPeople) {
      const groupId = createdGroups[person.groupName];
      const subCategoryId = createdSubCategories[`${person.groupName}-${person.subCatName}`];
      
      if (groupId) {
        const created = await this.createPerson({
          userId,
          groupId,
          subCategoryId: subCategoryId || null,
          name: person.name,
          role: person.role,
          satisfaction: person.satisfaction,
          lastContact: person.lastContact,
          goal: person.goal,
          age: person.age,
          mbtiUserInput: person.mbtiUserInput,
          mbtiClaimed: person.mbtiClaimed,
          mbtiAiAnalyzed: person.mbtiAiAnalyzed,
          mbtiAiConfidence: person.mbtiAiConfidence,
        });
        createdPeople[person.name] = created.id;
      }
    }

    const now = new Date();
    const demoEvents = [
      { personName: '민수', type: 'birthday' as const, title: '민수 생일', daysUntil: 5, note: '좋아하는 위스키 선물 준비하기' },
      { personName: '수진', type: 'anniversary' as const, title: '100일 기념일', daysUntil: 12, note: '레스토랑 예약 완료' },
      { personName: '엄마', type: 'birthday' as const, title: '엄마 생일', daysUntil: 23, note: '건강검진 선물 고려 중' },
      { personName: '교수님', type: 'meeting' as const, title: '교수님 미팅', daysUntil: 3, note: '논문 진행상황 공유' },
      { personName: '아내', type: 'anniversary' as const, title: '결혼기념일', daysUntil: 45 },
      { personName: '김부장님', type: 'reminder' as const, title: '분기 보고 미팅', daysUntil: 7, note: '성과 자료 준비' },
      { personName: '아빠', type: 'custom' as const, title: '아빠 정년퇴직', daysUntil: 60, note: '가족 파티 계획하기' },
      { personName: '현우', type: 'meeting' as const, title: '현우 만남', daysUntil: 2, note: '강남역에서' },
    ];

    for (const event of demoEvents) {
      const personId = createdPeople[event.personName];
      const eventDate = new Date(now.getTime() + event.daysUntil * 24 * 60 * 60 * 1000);
      
      await this.createEvent({
        userId,
        personId: personId || null,
        type: event.type,
        title: event.title,
        date: eventDate,
        note: event.note,
      });
    }

    // 9가지 카테고리 알림: 관계유지, 목표괴리, 행동제안, 답장미루기, 위험신호, 중요한날, 감정체크, 회고, 리워드
    const demoNotifications = [
      // 1. 관계 유지 알림
      { groupName: '가족', icon: 'mail', message: '엄마와 연락한 지 9일이 지났어요. 지금 한 마디가 가장 효과적이에요.', cta: '문자 생성', ctaAction: 'generate_message', priority: 'high' as const },
      { groupName: '멘토', icon: 'book-open', message: '교수님과의 관계가 점점 "관심 필요" 단계로 이동 중이에요.', cta: '근황 공유', ctaAction: 'generate_message', priority: 'medium' as const },
      
      // 2. 목표 대비 괴리 알림
      { groupName: '가족', icon: 'bar-chart', message: '가족을 40%로 설정했지만, 지난 2주는 18%에 머물렀어요.', cta: '균형 맞추기', ctaAction: 'view_recommendation', priority: 'high' as const },
      { groupName: '연인', icon: 'target', message: '연인으로서의 행동 지표가 이번 주에 30% 감소했어요.', cta: '개선 방법', ctaAction: 'view_recommendation', priority: 'high' as const },
      
      // 3. 행동 제안 알림
      { groupName: '가족', icon: 'send', message: '지금 엄마에게 "수고 많으셨어요" 한 마디 보내면 좋아요.', cta: '바로 보내기', ctaAction: 'generate_message', priority: 'high' as const },
      { groupName: '연인', icon: 'calendar', message: '여자친구와 마지막 데이트가 3주 전이에요. 이번 주가 적기예요.', cta: '일정 잡기', ctaAction: 'schedule', priority: 'high' as const },
      
      // 4. 답장 미루기 방지 알림
      { groupName: '친구', icon: 'clock', message: '민수에게 아직 답장하지 않은 메시지가 있어요 (2일 전).', cta: '답장 준비', ctaAction: 'generate_message', priority: 'high' as const },
      { groupName: '직장', icon: 'message-circle', message: '이사님 메시지에 답장이 늦어지고 있어요. 지금 보내도 늦지 않아요.', cta: '답장하기', ctaAction: 'generate_message', priority: 'medium' as const },
      
      // 5. 관계 위험 신호 알림
      { groupName: '연인', icon: 'alert-triangle', message: '연인 관계에서 거리감이 커지고 있어요. 작은 관심이 필요해요.', cta: '해결책 보기', ctaAction: 'view_recommendation', priority: 'high' as const },
      { groupName: '친구', icon: 'alert-circle', message: '현우와의 대화에서 최근 부정 표현이 늘고 있어요.', cta: '분석 보기', ctaAction: 'view_recommendation', priority: 'high' as const },
      
      // 6. 중요한 날 대비 알림
      { groupName: '친구', icon: 'gift', message: '민수의 생일이 다음 주예요. 미리 축하 메시지를 준비해볼까요?', cta: '메시지 준비', ctaAction: 'generate_message', priority: 'medium' as const },
      { groupName: '가족', icon: 'cake', message: '장모님 생신까지 3일 남았어요. 선물을 준비해보세요.', cta: '선물 추천', ctaAction: 'view_recommendation', priority: 'high' as const },
      
      // 7. 감정 체크 질문 알림
      { groupName: '가족', icon: 'help-circle', message: '요즘 엄마와의 관계는 어떤가요? 😊편안함 😐보통 😕거리감', cta: '응답하기', ctaAction: 'answer_question', priority: 'low' as const },
      { groupName: '연인', icon: 'heart', message: '수진이와의 관계에서 요즘 느끼는 감정은 어떤가요?', cta: '체크하기', ctaAction: 'answer_question', priority: 'medium' as const },
      
      // 8. 하루 회고 알림
      { groupName: '가족', icon: 'sunset', message: '오늘 가장 잘 챙긴 관계는 누구였나요?', cta: '회고하기', ctaAction: 'reflection', priority: 'low' as const },
      { groupName: '가족', icon: 'sun', message: '내일 한 사람만 더 잘 챙긴다면 누구일까요?', cta: '계획하기', ctaAction: 'reflection', priority: 'low' as const },
      
      // 9. 관계 리워드 알림
      { groupName: '가족', icon: 'trophy', message: '이번 주 가족 관계 지수가 12% 상승했어요! 잘하고 있어요 👏', cta: '성과 보기', ctaAction: 'view_achievement', priority: 'medium' as const },
      { groupName: '연인', icon: 'award', message: '연인 관계 관리 목표를 3주 연속 달성했어요! 🎉', cta: '축하받기', ctaAction: 'view_achievement', priority: 'medium' as const },
    ];

    for (const notif of demoNotifications) {
      const groupId = createdGroups[notif.groupName];
      
      await this.createNotification({
        userId,
        groupId: groupId || null,
        icon: notif.icon,
        message: notif.message,
        cta: notif.cta,
        ctaAction: notif.ctaAction,
        priority: notif.priority,
      });
    }
  }

  // Coach Chat Sessions
  async getChatSessions(userId: string): Promise<CoachChatSession[]> {
    return db
      .select()
      .from(coachChatSessions)
      .where(eq(coachChatSessions.userId, userId))
      .orderBy(desc(coachChatSessions.createdAt));
  }

  async getChatSession(userId: string, sessionId: string): Promise<CoachChatSession | null> {
    const result = await db
      .select()
      .from(coachChatSessions)
      .where(and(eq(coachChatSessions.userId, userId), eq(coachChatSessions.id, sessionId)))
      .limit(1);
    return result[0] || null;
  }

  async createChatSession(data: InsertCoachChatSession): Promise<CoachChatSession> {
    const result = await db.insert(coachChatSessions).values(data).returning();
    return result[0];
  }

  async updateChatSession(userId: string, sessionId: string, data: Partial<InsertCoachChatSession>): Promise<CoachChatSession | null> {
    const result = await db
      .update(coachChatSessions)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(coachChatSessions.userId, userId), eq(coachChatSessions.id, sessionId)))
      .returning();
    return result[0] || null;
  }

  async deleteChatSession(userId: string, sessionId: string): Promise<boolean> {
    const result = await db
      .delete(coachChatSessions)
      .where(and(eq(coachChatSessions.userId, userId), eq(coachChatSessions.id, sessionId)))
      .returning();
    return result.length > 0;
  }

  // Coach Chat Messages
  async getChatMessages(userId: string, sessionId: string): Promise<CoachChatMessage[]> {
    return db
      .select()
      .from(coachChatMessages)
      .where(and(eq(coachChatMessages.userId, userId), eq(coachChatMessages.sessionId, sessionId)))
      .orderBy(asc(coachChatMessages.createdAt));
  }

  async createChatMessage(data: InsertCoachChatMessage): Promise<CoachChatMessage> {
    const result = await db.insert(coachChatMessages).values({
      ...data,
      role: data.role as 'user' | 'assistant',
    }).returning();
    return result[0];
  }
}

export const storage = new DatabaseStorage();

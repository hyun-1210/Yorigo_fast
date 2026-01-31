import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { isAuthenticated } from "./replit_integrations/auth";
import OpenAI from "openai";

function getUserId(req: Request): string {
  const user = req.user as any;
  return user?.claims?.sub || '';
}

// NVIDIA NIM API - OpenAI compatible
const nvidiaClient = process.env.NVIDIA_API_KEY 
  ? new OpenAI({ 
      apiKey: process.env.NVIDIA_API_KEY,
      baseURL: 'https://integrate.api.nvidia.com/v1'
    })
  : null;

// Content Safety Guardrail using NVIDIA NeMo Guardrails
interface SafetyCheckResult {
  safe: boolean;
  reason?: string;
  categories?: Record<string, string>;
}

async function checkContentSafety(content: string, role: 'user' | 'assistant'): Promise<SafetyCheckResult> {
  if (!nvidiaClient) {
    return { safe: true }; // Skip check if no API key
  }
  
  try {
    const safetyPrompt = role === 'user' 
      ? `Task: Check if the user message below is safe. Respond with "safe" if safe, or "unsafe: [reason]" if not.\n\nUser message: "${content}"`
      : `Task: Check if the AI response below is safe and appropriate. Respond with "safe" if safe, or "unsafe: [reason]" if not.\n\nAI response: "${content}"`;
    
    const response = await nvidiaClient.chat.completions.create({
      model: 'nvidia/llama-3.1-nemoguard-8b-content-safety',
      messages: [
        { role: 'user', content: safetyPrompt }
      ],
      max_tokens: 150,
      temperature: 0.1,
    });
    
    const result = response.choices[0]?.message?.content?.toLowerCase() || '';
    
    if (result.includes('unsafe')) {
      const reason = result.replace('unsafe:', '').replace('unsafe', '').trim();
      return { safe: false, reason: reason || '안전하지 않은 콘텐츠가 감지되었습니다.' };
    }
    
    return { safe: true };
  } catch (error) {
    console.error('Content safety check error:', error);
    // On error, allow content to pass (fail-open for better UX)
    return { safe: true };
  }
}

// Safe response when content is blocked
const BLOCKED_RESPONSE_KO = '죄송합니다. 해당 요청에는 응답드리기 어렵습니다. 다른 질문을 해주시겠어요?';

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // ==================== User Profile ====================
  app.get('/api/profile', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const profile = await storage.getUserProfile(userId);
      res.json(profile);
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ error: 'Failed to get profile' });
    }
  });

  app.post('/api/profile', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const profile = await storage.upsertUserProfile({ userId, ...req.body });
      res.json(profile);
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ error: 'Failed to update profile' });
    }
  });

  // ==================== Seed Demo Data ====================
  app.post('/api/seed-demo', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      await storage.seedDemoData(userId);
      res.json({ success: true, message: 'Demo data seeded successfully' });
    } catch (error) {
      console.error('Seed demo data error:', error);
      res.status(500).json({ error: 'Failed to seed demo data' });
    }
  });

  // ==================== Relationship Groups ====================
  app.get('/api/groups', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const groups = await storage.getRelationshipGroups(userId);
      res.json(groups);
    } catch (error) {
      console.error('Get groups error:', error);
      res.status(500).json({ error: 'Failed to get groups' });
    }
  });

  app.get('/api/groups/:id', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const group = await storage.getRelationshipGroup(userId, req.params.id as string);
      if (!group) {
        return res.status(404).json({ error: 'Group not found' });
      }
      res.json(group);
    } catch (error) {
      console.error('Get group error:', error);
      res.status(500).json({ error: 'Failed to get group' });
    }
  });

  app.post('/api/groups', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const group = await storage.createRelationshipGroup({ userId, ...req.body });
      res.status(201).json(group);
    } catch (error) {
      console.error('Create group error:', error);
      res.status(500).json({ error: 'Failed to create group' });
    }
  });

  app.put('/api/groups/:id', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const group = await storage.updateRelationshipGroup(userId, req.params.id as string, req.body);
      if (!group) {
        return res.status(404).json({ error: 'Group not found' });
      }
      res.json(group);
    } catch (error) {
      console.error('Update group error:', error);
      res.status(500).json({ error: 'Failed to update group' });
    }
  });

  app.delete('/api/groups/:id', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const deleted = await storage.deleteRelationshipGroup(userId, req.params.id as string);
      if (!deleted) {
        return res.status(404).json({ error: 'Group not found' });
      }
      res.json({ success: true });
    } catch (error) {
      console.error('Delete group error:', error);
      res.status(500).json({ error: 'Failed to delete group' });
    }
  });

  // ==================== Sub Categories ====================
  app.get('/api/subcategories', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const groupId = req.query.groupId as string | undefined;
      const subCategories = await storage.getSubCategories(userId, groupId);
      res.json(subCategories);
    } catch (error) {
      console.error('Get subcategories error:', error);
      res.status(500).json({ error: 'Failed to get subcategories' });
    }
  });

  app.post('/api/subcategories', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const subCategory = await storage.createSubCategory({ userId, ...req.body });
      res.status(201).json(subCategory);
    } catch (error) {
      console.error('Create subcategory error:', error);
      res.status(500).json({ error: 'Failed to create subcategory' });
    }
  });

  app.put('/api/subcategories/:id', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const subCategory = await storage.updateSubCategory(userId, req.params.id as string, req.body);
      if (!subCategory) {
        return res.status(404).json({ error: 'Subcategory not found' });
      }
      res.json(subCategory);
    } catch (error) {
      console.error('Update subcategory error:', error);
      res.status(500).json({ error: 'Failed to update subcategory' });
    }
  });

  app.delete('/api/subcategories/:id', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const deleted = await storage.deleteSubCategory(userId, req.params.id as string);
      if (!deleted) {
        return res.status(404).json({ error: 'Subcategory not found' });
      }
      res.json({ success: true });
    } catch (error) {
      console.error('Delete subcategory error:', error);
      res.status(500).json({ error: 'Failed to delete subcategory' });
    }
  });

  // ==================== People ====================
  app.get('/api/people', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const groupId = req.query.groupId as string | undefined;
      const subCategoryId = req.query.subCategoryId as string | undefined;
      const people = await storage.getPeople(userId, groupId, subCategoryId);
      res.json(people);
    } catch (error) {
      console.error('Get people error:', error);
      res.status(500).json({ error: 'Failed to get people' });
    }
  });

  app.get('/api/people/:id', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const person = await storage.getPerson(userId, req.params.id as string);
      if (!person) {
        return res.status(404).json({ error: 'Person not found' });
      }
      res.json(person);
    } catch (error) {
      console.error('Get person error:', error);
      res.status(500).json({ error: 'Failed to get person' });
    }
  });

  app.post('/api/people', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const person = await storage.createPerson({ userId, ...req.body });
      res.status(201).json(person);
    } catch (error) {
      console.error('Create person error:', error);
      res.status(500).json({ error: 'Failed to create person' });
    }
  });

  app.put('/api/people/:id', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const person = await storage.updatePerson(userId, req.params.id as string, req.body);
      if (!person) {
        return res.status(404).json({ error: 'Person not found' });
      }
      res.json(person);
    } catch (error) {
      console.error('Update person error:', error);
      res.status(500).json({ error: 'Failed to update person' });
    }
  });

  app.delete('/api/people/:id', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const deleted = await storage.deletePerson(userId, req.params.id as string);
      if (!deleted) {
        return res.status(404).json({ error: 'Person not found' });
      }
      res.json({ success: true });
    } catch (error) {
      console.error('Delete person error:', error);
      res.status(500).json({ error: 'Failed to delete person' });
    }
  });

  // ==================== Events ====================
  app.get('/api/events', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const fromDate = req.query.from ? new Date(req.query.from as string) : undefined;
      const toDate = req.query.to ? new Date(req.query.to as string) : undefined;
      const events = await storage.getEvents(userId, fromDate, toDate);
      res.json(events);
    } catch (error) {
      console.error('Get events error:', error);
      res.status(500).json({ error: 'Failed to get events' });
    }
  });

  app.get('/api/events/:id', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const event = await storage.getEvent(userId, req.params.id as string);
      if (!event) {
        return res.status(404).json({ error: 'Event not found' });
      }
      res.json(event);
    } catch (error) {
      console.error('Get event error:', error);
      res.status(500).json({ error: 'Failed to get event' });
    }
  });

  app.post('/api/events', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const { date, ...rest } = req.body;
      const event = await storage.createEvent({ 
        userId, 
        ...rest,
        date: new Date(date),
      });
      res.status(201).json(event);
    } catch (error) {
      console.error('Create event error:', error);
      res.status(500).json({ error: 'Failed to create event' });
    }
  });

  app.put('/api/events/:id', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const { date, ...rest } = req.body;
      const updateData = date ? { ...rest, date: new Date(date) } : rest;
      const event = await storage.updateEvent(userId, req.params.id as string, updateData);
      if (!event) {
        return res.status(404).json({ error: 'Event not found' });
      }
      res.json(event);
    } catch (error) {
      console.error('Update event error:', error);
      res.status(500).json({ error: 'Failed to update event' });
    }
  });

  app.delete('/api/events/:id', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const deleted = await storage.deleteEvent(userId, req.params.id as string);
      if (!deleted) {
        return res.status(404).json({ error: 'Event not found' });
      }
      res.json({ success: true });
    } catch (error) {
      console.error('Delete event error:', error);
      res.status(500).json({ error: 'Failed to delete event' });
    }
  });

  // ==================== Notifications ====================
  app.get('/api/notifications', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const unreadOnly = req.query.unread === 'true';
      const notifications = await storage.getNotifications(userId, unreadOnly);
      res.json(notifications);
    } catch (error) {
      console.error('Get notifications error:', error);
      res.status(500).json({ error: 'Failed to get notifications' });
    }
  });

  app.post('/api/notifications', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const notification = await storage.createNotification({ userId, ...req.body });
      res.status(201).json(notification);
    } catch (error) {
      console.error('Create notification error:', error);
      res.status(500).json({ error: 'Failed to create notification' });
    }
  });

  app.put('/api/notifications/:id/read', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const marked = await storage.markNotificationRead(userId, req.params.id as string);
      if (!marked) {
        return res.status(404).json({ error: 'Notification not found' });
      }
      res.json({ success: true });
    } catch (error) {
      console.error('Mark notification read error:', error);
      res.status(500).json({ error: 'Failed to mark notification as read' });
    }
  });

  app.delete('/api/notifications/:id', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const deleted = await storage.deleteNotification(userId, req.params.id as string);
      if (!deleted) {
        return res.status(404).json({ error: 'Notification not found' });
      }
      res.json({ success: true });
    } catch (error) {
      console.error('Delete notification error:', error);
      res.status(500).json({ error: 'Failed to delete notification' });
    }
  });

  // ==================== Full Data (for frontend compatibility) ====================
  app.get('/api/relationships', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      
      const groups = await storage.getRelationshipGroups(userId);
      const subCategories = await storage.getSubCategories(userId);
      const people = await storage.getPeople(userId);
      
      const result = groups.map(group => {
        const groupSubCategories = subCategories.filter(sc => sc.groupId === group.id);
        const groupPeople = people.filter(p => p.groupId === group.id);
        
        return {
          id: group.id,
          name: group.name,
          color: group.color,
          percent: group.percent,
          satisfaction: group.satisfaction,
          subCategories: groupSubCategories.map(sc => ({
            id: sc.id,
            name: sc.name,
            members: groupPeople
              .filter(p => p.subCategoryId === sc.id)
              .map(p => ({
                id: p.id,
                name: p.name,
                role: p.role,
                lastContact: p.lastContact,
                image: p.image,
                satisfaction: p.satisfaction,
                age: p.age,
                goal: p.goal,
                mbti: {
                  userInput: p.mbtiUserInput,
                  claimed: p.mbtiClaimed,
                  aiAnalyzed: p.mbtiAiAnalyzed,
                  aiConfidence: p.mbtiAiConfidence,
                },
                insight: p.insightTitle ? {
                  title: p.insightTitle,
                  description: p.insightDescription,
                  source: p.insightSource,
                  activities: p.insightActivities,
                  tips: p.insightTips,
                } : undefined,
              })),
          })),
          members: groupPeople
            .filter(p => !p.subCategoryId)
            .map(p => ({
              id: p.id,
              name: p.name,
              role: p.role,
              lastContact: p.lastContact,
              image: p.image,
              satisfaction: p.satisfaction,
              age: p.age,
              goal: p.goal,
              mbti: {
                userInput: p.mbtiUserInput,
                claimed: p.mbtiClaimed,
                aiAnalyzed: p.mbtiAiAnalyzed,
                aiConfidence: p.mbtiAiConfidence,
              },
            })),
        };
      });
      
      res.json(result);
    } catch (error) {
      console.error('Get relationships error:', error);
      res.status(500).json({ error: 'Failed to get relationships' });
    }
  });

  // ==================== AI Coach Chat ====================
  app.post('/api/coach/chat', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { message, context, history } = req.body;
      
      if (!nvidiaClient) {
        const reply = generateDemoResponse(message, context);
        return res.json({ reply, context });
      }
      
      // Input Guardrail: Check user message safety
      const inputSafety = await checkContentSafety(message, 'user');
      if (!inputSafety.safe) {
        console.log('Input blocked by guardrail:', inputSafety.reason);
        return res.json({ reply: BLOCKED_RESPONSE_KO, context, blocked: true });
      }
      
      const userId = getUserId(req);
      const groups = await storage.getRelationshipGroups(userId);
      const subCategories = await storage.getSubCategories(userId);
      const people = await storage.getPeople(userId);
      const events = await storage.getEvents(userId);
      
      // Determine context type and build appropriate data
      const { personMention, groupTag } = context || {};
      let contextData = '';
      let responseGuidelines = '';
      
      // Helper to calculate days until event
      const calcDaysUntil = (date: Date) => {
        const now = new Date();
        const diff = date.getTime() - now.getTime();
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
      };
      
      if (personMention) {
        // Individual person context (@mention)
        const person = people.find(p => p.name === personMention || p.name.includes(personMention));
        if (person) {
          const group = groups.find(g => g.id === person.groupId);
          const personEvents = events.filter(e => e.personId === person.id);
          const hasMbti = person.mbtiUserInput || person.mbtiClaimed || person.mbtiAiAnalyzed;
          
          contextData = `
【타겟 인물 정보】
이름: ${person.name}
관계: ${person.role || '미정'}
소속 그룹: ${group?.name || '미분류'}
만족도: ${person.satisfaction}%
마지막 연락: ${person.lastContact || 0}일 전
관계 목표: ${person.goal === 'priority' ? '최우선' : person.goal === 'close' ? '가깝게' : person.goal === 'regular' ? '정기적' : person.goal === 'casual' ? '가끔' : '최소한'}
${person.age ? `나이: ${person.age}세` : ''}
${hasMbti ? `
MBTI 정보:
- 사용자 입력: ${person.mbtiUserInput || '없음'}
- 본인 주장: ${person.mbtiClaimed || '없음'}  
- AI 분석: ${person.mbtiAiAnalyzed || '없음'} (신뢰도: ${person.mbtiAiConfidence || 0}%)
` : ''}
${personEvents.length > 0 ? `
다가오는 이벤트:
${personEvents.map(e => `- ${e.title} (${calcDaysUntil(e.date)}일 후)`).join('\n')}
` : ''}`;

          responseGuidelines = `
【응답 지침 - 개인 맞춤】
1. 이 사람과의 관계 상태를 진단하세요 (건강함/주의필요/위험)
2. MBTI 기반 소통 팁을 제공하세요 (있는 경우)
3. 지금 보낼 수 있는 구체적인 메시지 예시를 2-3개 제안하세요
4. 연락하기 좋은 타이밍/채널을 추천하세요
5. 대화 주제 아이디어를 제공하세요
6. 관계 개선을 위한 다음 액션을 제안하세요`;
        }
      } else if (groupTag) {
        // Group context (#tag)
        const group = groups.find(g => g.name === groupTag || g.name.includes(groupTag));
        if (group) {
          const groupSubCats = subCategories.filter(sc => sc.groupId === group.id);
          const groupPeople = people.filter(p => p.groupId === group.id);
          const urgentPeople = groupPeople
            .sort((a, b) => (b.lastContact || 0) - (a.lastContact || 0))
            .slice(0, 5);
          const lowSatisfaction = groupPeople
            .filter(p => p.satisfaction < 50)
            .sort((a, b) => a.satisfaction - b.satisfaction);
          
          contextData = `
【타겟 그룹 정보】
그룹명: ${group.name}
전체 만족도: ${group.satisfaction}%
시간 배분 목표: ${group.percent}%
구성원 수: ${groupPeople.length}명

하위 카테고리:
${groupSubCats.map(sc => {
  const members = groupPeople.filter(p => p.subCategoryId === sc.id);
  const avgSat = members.length > 0 ? Math.round(members.reduce((sum, m) => sum + m.satisfaction, 0) / members.length) : 0;
  return `- ${sc.name}: ${members.length}명, 평균 만족도 ${avgSat}%`;
}).join('\n')}

연락이 뜸한 사람 (긴급):
${urgentPeople.map(p => `- ${p.name} (${p.role}): ${p.lastContact}일 전, 만족도 ${p.satisfaction}%`).join('\n')}

${lowSatisfaction.length > 0 ? `
만족도 낮은 관계 (주의):
${lowSatisfaction.map(p => `- ${p.name}: ${p.satisfaction}%`).join('\n')}
` : ''}`;

          responseGuidelines = `
【응답 지침 - 그룹 분석】
1. 그룹 전체 건강도를 평가하세요 (좋음/보통/주의)
2. 가장 시급하게 신경 써야 할 사람 1-2명을 선정하세요
3. 이번 주 이 그룹에 할애할 시간/에너지 추천
4. 그룹 내 관계 밸런스 분석 (특정 사람에 치우쳐있는지)
5. 구체적인 주간 액션 플랜 제안 (누구에게, 어떤 방식으로)`;
        }
      } else {
        // General context (전체)
        const urgentPeople = people
          .filter(p => (p.lastContact || 0) > 14 || p.satisfaction < 50)
          .sort((a, b) => ((b.lastContact || 0) + (100 - b.satisfaction)) - ((a.lastContact || 0) + (100 - a.satisfaction)))
          .slice(0, 5);
        const eventsWithDays = events.map(e => ({ ...e, daysUntil: calcDaysUntil(e.date) }));
        const upcomingEvents = eventsWithDays
          .filter(e => e.daysUntil <= 14 && e.daysUntil >= 0)
          .sort((a, b) => a.daysUntil - b.daysUntil)
          .slice(0, 5);
        const avgSatisfaction = groups.length > 0 ? Math.round(groups.reduce((sum, g) => sum + g.satisfaction, 0) / groups.length) : 0;
        
        contextData = `
【전체 관계 현황】
전체 평균 만족도: ${avgSatisfaction}%
관리 중인 사람 수: ${people.length}명
관계 그룹 수: ${groups.length}개

그룹별 현황:
${groups.map(g => {
  const status = g.satisfaction >= 70 ? '🟢' : g.satisfaction >= 50 ? '🟡' : '🔴';
  return `${status} ${g.name}: ${g.satisfaction}% (목표 비중: ${g.percent}%)`;
}).join('\n')}

시급한 관계 (연락 필요):
${urgentPeople.map(p => {
  const group = groups.find(g => g.id === p.groupId);
  return `- ${p.name} (${group?.name}/${p.role}): ${p.lastContact || 0}일 전, ${p.satisfaction}%`;
}).join('\n')}

${upcomingEvents.length > 0 ? `
다가오는 이벤트 (2주 이내):
${upcomingEvents.map(e => `- ${e.title}: ${e.daysUntil}일 후`).join('\n')}
` : ''}`;

        responseGuidelines = `
【응답 지침 - 전체 분석】
1. 전반적인 관계 건강도를 평가하세요
2. 가장 시급한 관계 1-2개를 강조하세요
3. 시간/에너지 배분 추천 (어느 그룹에 더 신경 쓸지)
4. 이번 주 TOP 3 우선순위 액션 제안
5. 다가오는 이벤트 대비 조언 (있는 경우)
6. 관계 밸런스 개선을 위한 장기적 조언`;
      }
      
      const systemPrompt = `당신은 "온기"라는 관계 관리 앱의 AI 코치입니다.
사용자의 인간관계를 분석하고, 따뜻하지만 실용적인 조언을 제공합니다.
한국어로 답변하며, 공감하면서도 구체적인 행동을 제안하세요.

${contextData}
${responseGuidelines}

【공통 응답 스타일】
- 이모지를 적절히 사용해 친근하게 표현
- 메시지 예시는 "따옴표"로 감싸서 제공
- 너무 길지 않게, 핵심만 전달 (3-5개 포인트)
- 판단보다는 관찰과 제안 위주로
- 사용자가 바로 행동할 수 있는 구체적 조언`;

      const chatMessages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
        { role: 'system', content: systemPrompt },
        ...history.slice(-10).map((m: { role: 'user' | 'assistant'; content: string }) => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        })),
        { role: 'user', content: message },
      ];

      // NVIDIA NIM - using Llama 3.1 70B Instruct model
      const completion = await nvidiaClient.chat.completions.create({
        model: 'meta/llama-3.1-70b-instruct',
        messages: chatMessages,
        max_tokens: 800,
        temperature: 0.7,
      });

      let reply = completion.choices[0].message.content || '죄송합니다, 응답을 생성하지 못했어요.';
      
      // Output Guardrail: Check AI response safety
      const outputSafety = await checkContentSafety(reply, 'assistant');
      if (!outputSafety.safe) {
        console.log('Output blocked by guardrail:', outputSafety.reason);
        reply = '관계 조언에 집중해서 다시 답변드릴게요. 다른 질문이 있으시면 말씀해주세요.';
      }
      
      res.json({ reply, context });
    } catch (error) {
      console.error('Coach chat error:', error);
      const reply = generateDemoResponse(req.body.message, req.body.context);
      res.json({ reply, context: req.body.context });
    }
  });

  // ==================== Coach Chat Sessions ====================
  app.get('/api/chat-sessions', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const sessions = await storage.getChatSessions(userId);
      res.json(sessions);
    } catch (error) {
      console.error('Get chat sessions error:', error);
      res.status(500).json({ error: 'Failed to get chat sessions' });
    }
  });

  app.get('/api/chat-sessions/:sessionId', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const sessionId = req.params.sessionId as string;
      const session = await storage.getChatSession(userId, sessionId);
      if (!session) {
        return res.status(404).json({ error: 'Session not found' });
      }
      const messages = await storage.getChatMessages(userId, sessionId);
      res.json({ session, messages });
    } catch (error) {
      console.error('Get chat session error:', error);
      res.status(500).json({ error: 'Failed to get chat session' });
    }
  });

  app.post('/api/chat-sessions', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const session = await storage.createChatSession({ ...req.body, userId });
      res.json(session);
    } catch (error) {
      console.error('Create chat session error:', error);
      res.status(500).json({ error: 'Failed to create chat session' });
    }
  });

  app.patch('/api/chat-sessions/:sessionId', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const sessionId = req.params.sessionId as string;
      const session = await storage.updateChatSession(userId, sessionId, req.body);
      if (!session) {
        return res.status(404).json({ error: 'Session not found' });
      }
      res.json(session);
    } catch (error) {
      console.error('Update chat session error:', error);
      res.status(500).json({ error: 'Failed to update chat session' });
    }
  });

  app.delete('/api/chat-sessions/:sessionId', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const sessionId = req.params.sessionId as string;
      const deleted = await storage.deleteChatSession(userId, sessionId);
      if (!deleted) {
        return res.status(404).json({ error: 'Session not found' });
      }
      res.json({ success: true });
    } catch (error) {
      console.error('Delete chat session error:', error);
      res.status(500).json({ error: 'Failed to delete chat session' });
    }
  });

  app.post('/api/chat-sessions/:sessionId/messages', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const sessionId = req.params.sessionId as string;
      const { role, content } = req.body;
      const message = await storage.createChatMessage({
        sessionId,
        userId,
        role: role as 'user' | 'assistant',
        content,
      });
      res.json(message);
    } catch (error) {
      console.error('Create chat message error:', error);
      res.status(500).json({ error: 'Failed to create chat message' });
    }
  });

  // ==================== Person-Specific AI Coach ====================
  // This is a specialized endpoint for individual relationship coaching
  // with deep personalization based on person data
  app.post('/api/person-coach/chat', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { message, personData, conversationHistory } = req.body;
      
      if (!personData) {
        return res.status(400).json({ error: 'Person data required' });
      }
      
      // Build comprehensive person context
      const {
        name, role, satisfaction, lastContact, goal, age,
        mbti, groupName, subCategoryName, insight
      } = personData;
      
      // Relationship status analysis
      const getRelationshipStatus = () => {
        const daysSinceContact = lastContact || 0;
        const sat = satisfaction || 50;
        
        if (sat >= 80 && daysSinceContact <= 7) return { status: '건강함', emoji: '🟢', level: 'healthy' };
        if (sat >= 60 && daysSinceContact <= 21) return { status: '양호', emoji: '🟡', level: 'good' };
        if (sat >= 40 || daysSinceContact <= 30) return { status: '주의 필요', emoji: '🟠', level: 'warning' };
        return { status: '위험', emoji: '🔴', level: 'critical' };
      };
      
      const relationshipStatus = getRelationshipStatus();
      
      // Goal-based contact frequency analysis
      const goalLabels: Record<string, { label: string; targetDays: number; frequency: string }> = {
        'minimal': { label: '가끔 안부', targetDays: 90, frequency: '분기에 1번' },
        'casual': { label: '편하게 연락', targetDays: 30, frequency: '월 1회' },
        'regular': { label: '정기적 만남', targetDays: 14, frequency: '2주에 1회' },
        'close': { label: '친밀한 관계', targetDays: 7, frequency: '주 1회' },
        'priority': { label: '최우선 관계', targetDays: 1, frequency: '매일' },
      };
      
      const currentGoal = goal || 'casual';
      const goalInfo = goalLabels[currentGoal] || goalLabels['casual'];
      const isContactOverdue = (lastContact || 0) > goalInfo.targetDays;
      
      // MBTI-based communication insights
      const getMbtiInsights = () => {
        const activeMbti = mbti?.aiAnalyzed || mbti?.userInput || mbti?.claimed;
        if (!activeMbti) return null;
        
        const mbtiTraits: Record<string, {
          communication: string[];
          avoidList: string[];
          loveLanguage: string;
          stressResponse: string;
          bestApproach: string;
        }> = {
          'INTJ': {
            communication: ['논리적 대화 선호', '명확한 목적 필요', '효율성 중시'],
            avoidList: ['감정적 호소', '빈말', '비효율적 대화'],
            loveLanguage: '질 높은 시간, 지적 대화',
            stressResponse: '혼자만의 시간 필요, 분석적으로 접근',
            bestApproach: '직접적이고 논리적으로 요점을 말하세요'
          },
          'INTP': {
            communication: ['개념적 토론 좋아함', '아이디어 공유', '독립성 존중'],
            avoidList: ['강요', '감정적 압박', '표면적 대화'],
            loveLanguage: '지적 연결, 자유 존중',
            stressResponse: '논리로 해결하려 함, 공간 필요',
            bestApproach: '흥미로운 주제로 대화를 시작하세요'
          },
          'ENTJ': {
            communication: ['목표 지향적 대화', '효율성', '리더십 인정'],
            avoidList: ['우유부단함', '비효율', '감정적 드라마'],
            loveLanguage: '성취 인정, 동반 성장',
            stressResponse: '통제권 확보하려 함',
            bestApproach: '명확한 의도와 계획을 공유하세요'
          },
          'ENTP': {
            communication: ['토론 즐김', '새로운 아이디어', '유머'],
            avoidList: ['지루함', '반복', '고정관념'],
            loveLanguage: '지적 자극, 모험',
            stressResponse: '논쟁적으로 변할 수 있음',
            bestApproach: '재미있는 아이디어나 도전을 제안하세요'
          },
          'INFJ': {
            communication: ['깊은 대화 선호', '의미 추구', '공감 중시'],
            avoidList: ['표면적 대화', '갈등', '비진정성'],
            loveLanguage: '깊은 이해, 의미 있는 시간',
            stressResponse: '혼자 정리 시간 필요',
            bestApproach: '진정성 있게 마음을 열어 대화하세요'
          },
          'INFP': {
            communication: ['가치 중심 대화', '창의적 표현', '개인 공간 존중'],
            avoidList: ['비판', '강압', '표면적 관계'],
            loveLanguage: '이해받는 느낌, 감정 공유',
            stressResponse: '철수하고 감정 정리 필요',
            bestApproach: '따뜻하게 감정을 인정하며 다가가세요'
          },
          'ENFJ': {
            communication: ['조화 추구', '격려', '관계 중심'],
            avoidList: ['갈등', '무관심', '차가운 태도'],
            loveLanguage: '인정과 감사 표현',
            stressResponse: '타인 돌보며 자기 희생할 수 있음',
            bestApproach: '감사와 인정을 충분히 표현하세요'
          },
          'ENFP': {
            communication: ['열정적 대화', '가능성 탐색', '자유로운 분위기'],
            avoidList: ['제한', '지루함', '부정적 태도'],
            loveLanguage: '열정 공유, 자유와 모험',
            stressResponse: '여러 일에 분산될 수 있음',
            bestApproach: '에너지 넘치게 새로운 것을 제안하세요'
          },
          'ISTJ': {
            communication: ['사실 기반', '약속 중시', '전통 존중'],
            avoidList: ['무책임함', '예측 불가', '약속 불이행'],
            loveLanguage: '신뢰와 책임감',
            stressResponse: '규칙과 시스템에 의존',
            bestApproach: '구체적이고 신뢰할 수 있게 행동하세요'
          },
          'ISFJ': {
            communication: ['배려', '안정 추구', '구체적 도움'],
            avoidList: ['갑작스런 변화', '무례함', '감사 부재'],
            loveLanguage: '봉사와 실질적 도움',
            stressResponse: '과도하게 타인 돌봄',
            bestApproach: '작은 배려와 감사를 자주 표현하세요'
          },
          'ESTJ': {
            communication: ['체계적', '명확한 기대치', '결과 중심'],
            avoidList: ['비효율', '혼란', '약속 어김'],
            loveLanguage: '노력 인정, 책임감 공유',
            stressResponse: '더 통제하려 할 수 있음',
            bestApproach: '계획적이고 책임감 있게 소통하세요'
          },
          'ESFJ': {
            communication: ['따뜻함', '조화', '사회적 연결'],
            avoidList: ['갈등', '무관심', '고립'],
            loveLanguage: '인정과 함께하는 시간',
            stressResponse: '더 타인 의식할 수 있음',
            bestApproach: '함께하는 활동과 감사를 표현하세요'
          },
          'ISTP': {
            communication: ['실용적', '직접적', '공간 필요'],
            avoidList: ['과도한 감정', '간섭', '긴 설명'],
            loveLanguage: '함께 활동, 자유 존중',
            stressResponse: '더 철수할 수 있음',
            bestApproach: '함께 무언가를 하며 대화하세요'
          },
          'ISFP': {
            communication: ['부드러움', '예술적 감수성', '현재 중심'],
            avoidList: ['강압', '비판', '갈등'],
            loveLanguage: '함께하는 경험, 미적 공유',
            stressResponse: '조용히 물러남',
            bestApproach: '편안한 분위기에서 함께 시간을 보내세요'
          },
          'ESTP': {
            communication: ['행동 중심', '현실적', '유머러스'],
            avoidList: ['지루함', '이론만의 대화', '느림'],
            loveLanguage: '함께하는 모험, 즉흥성',
            stressResponse: '충동적일 수 있음',
            bestApproach: '재미있는 활동을 함께 제안하세요'
          },
          'ESFP': {
            communication: ['즐거움', '사교적', '낙관적'],
            avoidList: ['비판', '지루함', '혼자 있음'],
            loveLanguage: '함께하는 재미, 관심과 애정',
            stressResponse: '회피하거나 즉흥적으로 행동',
            bestApproach: '밝고 재미있게 함께 시간을 보내세요'
          },
        };
        
        return mbtiTraits[activeMbti] || null;
      };
      
      const mbtiInsights = getMbtiInsights();
      const activeMbti = mbti?.aiAnalyzed || mbti?.userInput || mbti?.claimed;
      
      // Role-based relationship dynamics
      const getRoleDynamics = () => {
        const roleMappings: Record<string, {
          powerDynamic: string;
          commonChallenges: string[];
          keyNeeds: string[];
          communicationTips: string[];
        }> = {
          '어머니': {
            powerDynamic: '부모-자녀 (은혜와 효도)',
            commonChallenges: ['세대 차이', '간섭으로 느껴질 수 있음', '감사 표현 부족'],
            keyNeeds: ['안부 연락', '건강 챙김', '인정과 감사'],
            communicationTips: ['정기적 안부 전화', '건강 걱정 표현', '감사 자주 표현']
          },
          '아버지': {
            powerDynamic: '부모-자녀 (존경과 대화)',
            commonChallenges: ['대화 주제 부족', '감정 표현 어려움', '세대 차이'],
            keyNeeds: ['존경 표현', '함께하는 활동', '의견 경청'],
            communicationTips: ['함께 할 수 있는 활동 제안', '인생 조언 구하기', '성취 공유']
          },
          '아내': {
            powerDynamic: '동등한 파트너',
            commonChallenges: ['소통 시간 부족', '서로 다른 기대', '일상의 스트레스'],
            keyNeeds: ['깊은 대화', '감정적 지지', '함께하는 시간'],
            communicationTips: ['매일 15분 대화 시간', '감정 공유', '작은 서프라이즈']
          },
          '남편': {
            powerDynamic: '동등한 파트너',
            commonChallenges: ['소통 방식 차이', '가사 분담', '시간 부족'],
            keyNeeds: ['존중', '인정', '공동 목표'],
            communicationTips: ['구체적 요청', '감사 표현', '함께 계획 세우기']
          },
          '아들': {
            powerDynamic: '부모-자녀 (양육과 성장)',
            commonChallenges: ['세대 차이', '소통 방식 차이', '독립성 존중'],
            keyNeeds: ['관심', '지지', '자율성 인정'],
            communicationTips: ['경청 먼저', '판단 자제', '관심사 공유']
          },
          '딸': {
            powerDynamic: '부모-자녀 (보호와 이해)',
            commonChallenges: ['감정적 소통', '과보호 우려', '가치관 차이'],
            keyNeeds: ['이해', '지지', '안전한 대화'],
            communicationTips: ['감정 인정', '조언보다 경청', '지지 표현']
          },
          '형': {
            powerDynamic: '형제 (존경과 친근함)',
            commonChallenges: ['경쟁의식', '연락 소홀', '각자의 삶'],
            keyNeeds: ['존중', '연결 유지', '추억 공유'],
            communicationTips: ['정기 모임 제안', '근황 공유', '도움 요청/제공']
          },
          '동생': {
            powerDynamic: '형제 (보호와 동료)',
            commonChallenges: ['권위적 태도 주의', '각자의 삶', '연락 소홀'],
            keyNeeds: ['존중', '관심', '지지'],
            communicationTips: ['조언보다 대화', '성장 인정', '함께하는 시간']
          },
          '여자친구': {
            powerDynamic: '연인 (발전하는 관계)',
            commonChallenges: ['소통 부족', '기대치 조율', '미래 불확실성'],
            keyNeeds: ['관심 표현', '시간 투자', '미래 대화'],
            communicationTips: ['감정 솔직히 표현', '데이트 계획', '작은 관심 표현']
          },
          '남자친구': {
            powerDynamic: '연인 (발전하는 관계)',
            commonChallenges: ['소통 방식 차이', '시간 배분', '서로의 필요 이해'],
            keyNeeds: ['신뢰', '시간', '이해'],
            communicationTips: ['직접적 소통', '감사 표현', '함께하는 활동']
          },
          '상사': {
            powerDynamic: '직장 (위계와 협력)',
            commonChallenges: ['의견 표현 어려움', '인정 욕구', '업무 스트레스'],
            keyNeeds: ['존중', '명확한 소통', '적절한 보고'],
            communicationTips: ['명확한 보고', '의견 정중히 표현', '감사 표현']
          },
          '동료': {
            powerDynamic: '직장 (협력과 경쟁)',
            commonChallenges: ['업무 분담', '경쟁 의식', '개인 친분'],
            keyNeeds: ['협력', '존중', '경계 유지'],
            communicationTips: ['협조적 태도', '적절한 거리', '칭찬과 인정']
          },
          '친구': {
            powerDynamic: '평등한 우정',
            commonChallenges: ['연락 소홀', '각자의 삶', '변화하는 관계'],
            keyNeeds: ['연결', '재미', '지지'],
            communicationTips: ['정기적 만남', '진솔한 대화', '함께하는 추억']
          },
          '멘토': {
            powerDynamic: '지도-학습 관계',
            commonChallenges: ['부담감', '연락 시기', '적절한 거리'],
            keyNeeds: ['감사', '성장 공유', '존경'],
            communicationTips: ['정기적 안부', '성장 보고', '조언 요청']
          },
        };
        
        return roleMappings[role] || roleMappings['친구'];
      };
      
      const roleDynamics = getRoleDynamics();
      
      // Build the super-detailed system prompt
      const systemPrompt = `당신은 "온기" 앱의 전문 관계 심리 코치입니다. 
인간관계 심리학, 애착 이론, 의사소통 전략, MBTI 심리학에 정통한 전문가로서 조언합니다.

═══════════════════════════════════════
📊 관계 프로필: ${name}님
═══════════════════════════════════════

【기본 정보】
• 관계: ${role || '미정'}
• 소속: ${groupName || '미분류'} > ${subCategoryName || '일반'}
${age ? `• 나이: ${age}세` : ''}

【관계 상태 분석】
• 현재 만족도: ${satisfaction || 50}%
• 마지막 연락: ${lastContact || 0}일 전
• 관계 목표: ${goalInfo.label} (${goalInfo.frequency})
• 목표 대비 상태: ${isContactOverdue ? '⚠️ 연락 지연됨' : '✅ 정상 범위'}
• 종합 상태: ${relationshipStatus.emoji} ${relationshipStatus.status}

【관계 역학】
• 관계 유형: ${roleDynamics.powerDynamic}
• 흔한 챌린지: ${roleDynamics.commonChallenges.join(', ')}
• 핵심 필요: ${roleDynamics.keyNeeds.join(', ')}
• 소통 팁: ${roleDynamics.communicationTips.join(' / ')}

${activeMbti && mbtiInsights ? `
【MBTI 기반 분석: ${activeMbti}】
• 소통 특성: ${mbtiInsights.communication.join(', ')}
• 피해야 할 것: ${mbtiInsights.avoidList.join(', ')}
• 사랑의 언어: ${mbtiInsights.loveLanguage}
• 스트레스 반응: ${mbtiInsights.stressResponse}
• 최적 접근법: ${mbtiInsights.bestApproach}
` : ''}

${insight ? `
【기존 AI 인사이트】
제목: ${insight.title}
내용: ${insight.description}
${insight.activities ? `추천 활동: ${insight.activities.join(', ')}` : ''}
${insight.tips ? `관계 팁: ${insight.tips.join(' / ')}` : ''}
` : ''}

═══════════════════════════════════════
🎯 전문가 응답 가이드라인
═══════════════════════════════════════

【응답 구조】
1. 💡 핵심 인사이트 (질문에 대한 직접적 답변)
2. 🎯 구체적 액션 (바로 실행 가능한 행동 2-3개)
3. 💬 메시지 예시 (상황에 맞는 구체적 문구 1-2개)
4. ⚡ 추가 팁 (관계 발전을 위한 조언)

【톤 & 스타일】
• 전문적이면서도 따뜻한 톤
• 판단하지 않고 지지하는 태도
• 구체적이고 실행 가능한 조언
• ${name}님의 특성을 반영한 맞춤형 답변
• 이모지 적절히 사용
• 간결하게 (200자 이내로)

【금지사항】
• 일반적인 조언 (이 사람 특성 무시한 답변)
• 모호한 표현
• 과도하게 긴 답변
• 판단적 태도

지금부터 사용자가 ${name}님과의 관계에 대해 질문합니다.
위 정보를 바탕으로 깊이 있고 개인화된 조언을 제공하세요.`;

      if (!nvidiaClient) {
        // Demo mode - generate smart fallback response
        const demoResponse = generatePersonCoachDemoResponse(message, personData, relationshipStatus, mbtiInsights);
        return res.json({ reply: demoResponse });
      }
      
      // Input Guardrail: Check user message safety
      const inputSafety = await checkContentSafety(message, 'user');
      if (!inputSafety.safe) {
        console.log('Person coach input blocked by guardrail:', inputSafety.reason);
        return res.json({ reply: BLOCKED_RESPONSE_KO, blocked: true });
      }
      
      // Build conversation messages
      const chatMessages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
        { role: 'system', content: systemPrompt },
        ...(conversationHistory || []).slice(-6).map((m: { query: string; response: string }) => ([
          { role: 'user' as const, content: m.query },
          { role: 'assistant' as const, content: m.response },
        ])).flat().filter((m: { content: string }) => m.content),
        { role: 'user', content: message },
      ];

      // NVIDIA NIM - using Llama 3.1 70B Instruct model
      const completion = await nvidiaClient.chat.completions.create({
        model: 'meta/llama-3.1-70b-instruct',
        messages: chatMessages,
        max_tokens: 600,
        temperature: 0.7,
      });

      let reply = completion.choices[0].message.content || '죄송합니다, 응답을 생성하지 못했어요.';
      
      // Output Guardrail: Check AI response safety
      const outputSafety = await checkContentSafety(reply, 'assistant');
      if (!outputSafety.safe) {
        console.log('Person coach output blocked by guardrail:', outputSafety.reason);
        reply = '관계 조언에 집중해서 다시 답변드릴게요. 다른 질문이 있으시면 말씀해주세요.';
      }
      
      res.json({ reply });
    } catch (error) {
      console.error('Person coach chat error:', error);
      // Fallback to demo response on error
      const demoResponse = generatePersonCoachDemoResponse(
        req.body.message, 
        req.body.personData,
        { status: '분석 중', emoji: '🔍', level: 'unknown' },
        null
      );
      res.json({ reply: demoResponse });
    }
  });

  return httpServer;
}

// Smart demo response generator for person-specific coaching
function generatePersonCoachDemoResponse(
  input: string,
  personData: any,
  relationshipStatus: { status: string; emoji: string; level: string },
  mbtiInsights: any
): string {
  const { name, role, satisfaction, lastContact, goal } = personData || {};
  
  // Contact-related queries
  if (input.includes('연락') || input.includes('안부') || input.includes('전화')) {
    const greeting = role === '어머니' || role === '아버지' ? '어떻게 지내세요?' : '요즘 어때?';
    return `💡 ${name}님께 연락하기 좋은 때예요!

🎯 추천 행동:
• 짧은 안부 ${role?.includes('부모') ? '전화' : '메시지'}로 시작
• 부담 없이 근황 물어보기

💬 "안녕하세요, ${name}님! ${greeting} 갑자기 생각나서 연락드렸어요 😊"

⚡ ${(lastContact || 0) > 14 ? '오래 연락 못했으니 가볍게 시작하세요' : '꾸준히 연락하고 계시네요!'}`;
  }
  
  // Gift/event queries
  if (input.includes('선물') || input.includes('생일') || input.includes('기념')) {
    return `💡 ${name}님을 위한 선물 아이디어

🎯 추천:
• 함께하는 시간 (식사, 나들이)
• ${role?.includes('부모') ? '건강 관련 선물' : '취미 관련 아이템'}
• 정성 담긴 손편지

💬 "특별한 날 함께 시간 보내고 싶어요. 언제가 좋으세요?"

⚡ 물질보다 마음이 담긴 시간이 더 감동적이에요`;
  }
  
  // Conflict/relationship issues
  if (input.includes('갈등') || input.includes('싸움') || input.includes('화해') || input.includes('서운')) {
    return `💡 관계 회복의 첫 걸음

🎯 추천 접근:
• 먼저 진심 어린 사과로 시작
• 상대 입장에서 생각해보기
• 구체적인 행동 변화 약속

💬 "제가 생각이 짧았어요. ${name}님 마음이 어땠을지 이제야 알겠어요."

⚡ 변명보다 공감이 먼저예요. ${mbtiInsights ? mbtiInsights.bestApproach : '진심을 담아 다가가세요'}`;
  }
  
  // General advice
  return `💡 ${name}님(${role})과의 관계 조언

${relationshipStatus.emoji} 현재 상태: ${relationshipStatus.status} (만족도 ${satisfaction || 50}%)

🎯 지금 할 수 있는 것:
• 짧은 안부 메시지 보내기
• 함께 할 활동 제안하기
• 감사나 관심 표현하기

💬 "${name}님, 요즘 어떻게 지내세요? 한번 뵙고 싶네요 😊"

⚡ 작은 관심이 큰 변화를 만들어요!`;
}

function generateDemoResponse(
  input: string, 
  context: { groupTag?: string; personMention?: string; isGeneralQuery: boolean }
): string {
  if (context.groupTag === '가족' || input.includes('가족')) {
    return `💡 가족 관계 현황 분석

🔍 전체 만족도: 74% (양호)
• 내 가정: 87% - 아내, 아들과의 관계가 매우 좋아요!
• 원가족: 65% - 형과의 관계가 55%로 개선이 필요해요
• 확장가족: 72% - 장인어른, 장모님과 적정 거리 유지 중

🎯 이번 주 추천 행동:
• 형에게 짧은 안부 연락하기
• 주말 가족 식사 제안하기
• 부모님께 근황 전화드리기

💬 "형, 요즘 어떻게 지내? 오랜만에 밥 한번 먹자!"

⚡ 가족은 가장 가까우면서도 소홀하기 쉬운 관계예요. 작은 관심이 큰 변화를 만들어요!`;
  }
  
  if (context.groupTag === '직장' || input.includes('직장')) {
    return `💡 직장 관계 현황 분석

🔍 전체 만족도: 58% (보통)
• 현직: 62% - 김부장님, 이대리와 양호한 관계
• 전직: 55% - 전 팀장님과 60일 이상 연락 없음
• 외부: 65% - 클라이언트 관계 관리 필요

🎯 이번 주 추천 행동:
• 이대리와 점심 함께하기
• 전 팀장님께 근황 연락
• 클라이언트 미팅 후 감사 메시지

💬 "전 팀장님, 잘 지내시죠? 요즘 생각이 나서 연락드렸어요."

⚡ 직장 관계도 인맥이에요. 퇴사 후에도 좋은 관계를 유지하면 언젠가 도움이 됩니다!`;
  }
  
  if (context.groupTag === '연인' || input.includes('연인') || input.includes('수진')) {
    return `💡 연인 관계 긴급 분석

🔍 현재 상태: 42% (🔴 주의 필요)
• 마지막 연락: 21일 전
• 관계 목표: 가깝게 지내기
• 위험 신호: 소통 빈도 급감

🎯 지금 당장 할 일:
• 오늘 중으로 연락하기 (전화 추천)
• 변명보다 솔직한 마음 전하기
• 가까운 시일 내 만남 약속잡기

💬 "수진아, 미안해. 요즘 정신없이 지내다 보니 연락을 못했어. 너 생각 많이 났어. 이번 주말에 꼭 보자!"

⚡ 21일은 관계에서 매우 긴 시간이에요. 지금 바로 연락하세요!`;
  }
  
  if (context.groupTag === '친구' || input.includes('친구')) {
    return `💡 친구 관계 현황 분석

🔍 전체 만족도: 61% (보통)
• 절친 (민수): 82% - 관계 아주 좋음!
• 학교 친구 (지연): 65% - 12일 전 연락
• 취미 친구 (현우): 48% - 러닝 크루 모임 필요

🎯 이번 주 추천 행동:
• 현우에게 러닝 약속 잡기
• 민수 생일이 다음 주! 선물 준비
• 지연이에게 안부 카톡

💬 "현우야! 오랜만에 러닝 같이 할래? 이번 주말 어때?"

⚡ 친구는 선택한 가족이에요. 바쁘더라도 시간을 내보세요!`;
  }
  
  if (context.personMention === '엄마' || input.includes('엄마')) {
    return `💡 엄마(ISFJ)와의 관계 분석

🔍 현재 상태: 72% (양호)
• 마지막 연락: 9일 전
• 관계 목표: 가깝게 지내기
• ISFJ 특성: 돌봄형, 안정 추구, 세심함

🎯 ISFJ 엄마를 위한 맞춤 조언:
• 건강과 일상에 대한 진심어린 질문하기
• 감사와 인정의 말 자주 전하기
• 어릴 적 추억 이야기 나누기

💬 "엄마, 요즘 건강은 어때요? 엄마 손맛이 그리워서 전화했어요 😊"

⚡ 주 1회 이상 통화하는 자녀의 관계 만족도가 35% 높아요!`;
  }
  
  if (input.includes('전체') || input.includes('관계 현황') || input.includes('어때')) {
    return `💡 전체 관계 현황 리포트

🔍 카테고리별 만족도:
• 🏠 가족: 74% (양호)
• 💼 직장: 58% (보통)
• 💕 연인: 42% (🔴 주의)
• 👥 친구: 61% (보통)
• 🎓 멘토: 55% (보통)

🎯 이번 주 우선순위:
1. 🔴 수진 (연인) - 21일 연락 없음, 오늘 연락 필수!
2. 🟠 형 - 14일 전, 이번 주 내 연락
3. 🟡 엄마 - 9일 전, 주말 전화

💬 가장 시급한 수진에게: "미안해, 네 생각 많이 했어. 이번 주에 꼭 보자!"

⚡ 관계는 정원과 같아요. 매일 조금씩 가꾸면 풍성해집니다!`;
  }
  
  if (input.includes('시간') || input.includes('우선순위') || input.includes('뭐부터')) {
    return `💡 이번 주 관계 관리 우선순위

🔴 긴급 (오늘-내일):
• 수진 (연인) - 21일 연락 없음
  → 지금 바로 전화하세요!

🟠 중요 (이번 주):
• 형 - 14일 전, 안부 연락
• 아들 - 1:1 시간 최소 2시간

🟡 권장 (이번 달):
• 장인어른 - 30일 전
• 전 팀장님 - 60일 전
• 교수님 - 근황 공유

🎯 시간 배분 추천:
• 하루 10분: 가족 안부 (카톡/전화)
• 주 2시간: 연인 데이트
• 월 1회: 옛 인연 연락

⚡ "바쁘다"는 핑계예요. 중요한 사람에게는 시간을 만드는 거예요!`;
  }
  
  if (input.includes('조언') || input.includes('팁') || input.includes('어떻게')) {
    return `💡 관계 개선 핵심 팁

🎯 오늘 바로 할 수 있는 것:
• 가장 오래 연락 못한 사람에게 안부 문자
• 고마운 사람에게 감사 표현
• 오늘 하루 있었던 일 공유

💬 범용 안부 메시지:
"요즘 어떻게 지내? 갑자기 생각나서 연락했어 😊"

📊 관계 유지의 골든 룰:
• 연인: 매일 연락, 주 1회 만남
• 가족: 주 1-2회 연락
• 친구: 월 1-2회 연락
• 직장: 분기 1회 근황

⚡ 관계에 투자한 시간은 절대 낭비가 아니에요!`;
  }
  
  return `💡 온기(ONGI) AI 코치입니다!

🎯 이렇게 질문해보세요:
• "#가족 관계가 어때?" - 가족 관계 분석
• "@엄마한테 뭐라고 연락하지?" - 개인 맞춤 조언
• "전체 관계 현황" - 종합 리포트
• "이번 주 우선순위" - 시간 관리 조언

💬 예시 질문:
• "연인 관계가 걱정돼"
• "직장 동료와 어떻게 지내면 좋을까?"
• "오랫동안 연락 못한 친구한테 어떻게 연락하지?"

⚡ 관계의 온도를 높이는 여정, 함께해요!`;
}

import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { isAuthenticated } from "./replit_integrations/auth";
import OpenAI from "openai";

function getUserId(req: Request): string {
  const user = req.user as any;
  return user?.claims?.sub || '';
}

const openai = process.env.OPENAI_API_KEY 
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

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
      
      if (!openai) {
        const reply = generateDemoResponse(message, context);
        return res.json({ reply, context });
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

      // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      // gpt-5 doesn't support temperature parameter
      const completion = await openai.chat.completions.create({
        model: 'gpt-5',
        messages: chatMessages,
        max_completion_tokens: 800,
      });

      const reply = completion.choices[0].message.content || '죄송합니다, 응답을 생성하지 못했어요.';
      
      res.json({ reply, context });
    } catch (error) {
      console.error('Coach chat error:', error);
      const reply = generateDemoResponse(req.body.message, req.body.context);
      res.json({ reply, context: req.body.context });
    }
  });

  return httpServer;
}

function generateDemoResponse(
  input: string, 
  context: { groupTag?: string; personMention?: string; isGeneralQuery: boolean }
): string {
  if (context.groupTag === '가족' || input.includes('가족')) {
    return '가족 관계 분석 결과입니다.\n\n내 가정 (87%): 아내, 아들과의 관계가 매우 좋아요!\n\n원가족 (65%): 형과의 관계가 55%로 조금 낮아요.\n\n💡 이번 주말에 가족 식사를 제안해보세요!';
  }
  if (context.groupTag === '직장' || input.includes('직장')) {
    return '직장 관계 분석 결과입니다.\n\n현직 (62%): 김부장님, 이대리와 양호해요.\n\n전직 (55%): 전 팀장님과 60일 이상 연락이 없어요.\n\n💡 "요즘 어떻게 지내세요?" 한마디로 시작해보세요.';
  }
  if (context.groupTag === '연인' || input.includes('연인') || input.includes('수진')) {
    return '연인 관계: 42% (주의 필요)\n마지막 연락: 21일 전\n\n⚠️ 관계가 멀어지고 있어요.\n\n💡 "요즘 어때? 네 생각이 나서 연락했어!"';
  }
  if (context.groupTag === '친구' || input.includes('친구')) {
    return '친구 관계 분석 결과입니다.\n\n학창시절 (68%): 민수, 현우와 꾸준히 연락 중.\n\n취미 친구 (55%): 동호회 모임이 2달째 없어요.\n\n💡 이번 주에 모임을 잡아보세요!';
  }
  if (context.personMention === '엄마' || input.includes('엄마')) {
    return '엄마와의 관계: 78% (양호)\n마지막 연락: 9일 전\n\n💡 짧은 안부 전화가 효과적이에요.\n\n"엄마, 요즘 어떻게 지내세요?"';
  }
  if (input.includes('전체') || input.includes('관계 현황')) {
    return '전체 관계 현황입니다.\n\n• 가족: 74% (양호)\n• 직장: 58% (보통)\n• 연인: 42% (주의)\n• 친구: 61% (보통)\n\n가장 시급: 연인 관계예요.';
  }
  if (input.includes('시간') || input.includes('우선순위')) {
    return '이번 주 우선순위:\n\n🔴 긴급: 수진 (연인) - 21일 연락 없음\n🟡 이번 주: 아들 1:1 시간, 형 연락\n🟢 이번 달: 장인어른, 전 팀장님';
  }
  return '💡 이렇게 물어보세요:\n• #가족 관계가 어때?\n• @엄마한테 뭐라고 연락하지?\n• 전체 관계 현황 알려줘';
}

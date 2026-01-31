import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface CoachChatRequest {
  message: string;
  context: {
    groupTag?: string;
    personMention?: string;
    isGeneralQuery: boolean;
  };
  history: ChatMessage[];
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Coach Chat API - Ready for LLM integration
  app.post('/api/coach/chat', async (req, res) => {
    try {
      const { message, context, history } = req.body as CoachChatRequest;
      
      // TODO: Replace with actual LLM API call
      // Example integration with OpenAI:
      // const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      // const completion = await openai.chat.completions.create({
      //   model: 'gpt-4',
      //   messages: [
      //     { role: 'system', content: COACH_SYSTEM_PROMPT },
      //     ...history.map(m => ({ role: m.role, content: m.content })),
      //     { role: 'user', content: message }
      //   ],
      // });
      // const reply = completion.choices[0].message.content;
      
      // Demo response for now
      const reply = generateDemoResponse(message, context);
      
      res.json({ reply, context });
    } catch (error) {
      console.error('Coach chat error:', error);
      res.status(500).json({ error: 'Failed to process chat message' });
    }
  });

  return httpServer;
}

function generateDemoResponse(
  input: string, 
  context: CoachChatRequest['context']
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

import type { Person, PersonMBTI, RelationshipInsight } from './data';

export interface PersonCoachData {
  name: string;
  role?: string;
  satisfaction?: number;
  lastContact?: number;
  goal?: string;
  age?: number;
  mbti?: PersonMBTI;
  groupName?: string;
  subCategoryName?: string;
  insight?: RelationshipInsight;
}

export interface ConversationMessage {
  query: string;
  response: string;
}

export async function sendPersonCoachMessage(
  message: string,
  personData: PersonCoachData,
  conversationHistory: ConversationMessage[] = []
): Promise<string> {
  try {
    const response = await fetch('/api/person-coach/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        personData,
        conversationHistory,
      }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to get response from person coach');
    }
    
    const data = await response.json();
    return data.reply;
  } catch (error) {
    console.error('Person coach API error:', error);
    return generateLocalFallback(message, personData);
  }
}

function generateLocalFallback(message: string, personData: PersonCoachData): string {
  const { name, role, satisfaction, lastContact } = personData;
  
  if (message.includes('연락') || message.includes('안부')) {
    return `💡 ${name}님께 연락하기 좋은 때예요!

🎯 추천:
• 짧은 안부 메시지로 시작
• 부담 없이 근황 물어보기

💬 "안녕하세요, ${name}님! 요즘 어떻게 지내세요? 😊"`;
  }
  
  if (message.includes('선물') || message.includes('생일')) {
    return `💡 ${name}님을 위한 선물 팁

🎯 추천:
• 함께하는 시간이 최고의 선물
• 관심사에 맞는 작은 선물

💬 "특별한 날 함께 시간 보내고 싶어요!"`;
  }
  
  return `💡 ${name}님(${role || '소중한 분'})과의 관계

현재 상태: 만족도 ${satisfaction || 50}%, ${lastContact || 0}일 전 연락

🎯 추천:
• 짧은 안부로 시작
• 진심을 담은 소통

💬 "${name}님, 생각나서 연락드려요 😊"`;
}

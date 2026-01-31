export interface SubCategory {
  id: string;
  name: string;
  members: Person[];
}

export interface RelationshipGroup {
  id: string;
  name: string;
  percent: number;
  satisfaction: number;
  color: string;
  subCategories: SubCategory[];
  members: Person[];
}

export interface RelationshipInsight {
  title: string;
  description: string;
  source?: string;
  activities?: string[];
  tips?: string[];
}

export type RelationshipGoal = 
  | 'minimal'      // 가끔 안부만
  | 'casual'       // 편하게 연락
  | 'regular'      // 정기적 만남
  | 'close'        // 친밀한 관계
  | 'priority';    // 최우선 관계

export const relationshipGoalLabels: Record<RelationshipGoal, { label: string; description: string; contactDays: number }> = {
  'minimal': { label: '가끔 안부', description: '명절/생일에 인사하면 OK', contactDays: 90 },
  'casual': { label: '편하게 연락', description: '한 달에 한 번 연락', contactDays: 30 },
  'regular': { label: '정기적 만남', description: '2주에 한 번 만남/통화', contactDays: 14 },
  'close': { label: '친밀한 관계', description: '일주일에 한 번 이상', contactDays: 7 },
  'priority': { label: '최우선 관계', description: '매일 소통하는 사이', contactDays: 1 },
};

export interface PersonMBTI {
  userInput?: string;      // 내가 입력한 MBTI
  claimed?: string;        // 그 사람이 주장하는 MBTI
  aiAnalyzed?: string;     // AI가 분석한 MBTI
  aiConfidence?: number;   // AI 분석 신뢰도 (0-100)
}

export interface Person {
  id: string;
  name: string;
  role: string;
  lastContact?: number;
  image?: string;
  satisfaction?: number;
  age?: number;
  insight?: RelationshipInsight;
  goal?: RelationshipGoal;
  mbti?: PersonMBTI;
}

export interface Notification {
  id: string;
  groupId: string;
  icon: string;
  message: string;
  cta: string;
  ctaAction: string;
  timestamp: string;
  priority: 'high' | 'medium' | 'low';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  tags?: string[];
}

import momImg from '@/assets/personas/mom.jpg';
import dadImg from '@/assets/personas/dad.jpg';
import brotherImg from '@/assets/personas/brother.jpg';
import wifeImg from '@/assets/personas/wife.jpg';
import sonImg from '@/assets/personas/son.jpg';
import fatherInLawImg from '@/assets/personas/father-in-law.jpg';
import motherInLawImg from '@/assets/personas/mother-in-law.jpg';
import bossImg from '@/assets/personas/boss.jpg';
import colleague1Img from '@/assets/personas/colleague1.jpg';
import colleague2Img from '@/assets/personas/colleague2.jpg';
import exBossImg from '@/assets/personas/ex-boss.jpg';
import clientImg from '@/assets/personas/client.jpg';
import girlfriendImg from '@/assets/personas/girlfriend.jpg';
import friend1Img from '@/assets/personas/friend1.jpg';
import friend2Img from '@/assets/personas/friend2.jpg';
import friend3Img from '@/assets/personas/friend3.jpg';
import mentorImg from '@/assets/personas/mentor.jpg';
import seniorImg from '@/assets/personas/senior.jpg';
import networkImg from '@/assets/personas/network.jpg';
import communityImg from '@/assets/personas/community.jpg';
import lostImg from '@/assets/personas/lost.jpg';

export const relationshipGroups: RelationshipGroup[] = [
  {
    id: 'family',
    name: '가족',
    percent: 25,
    satisfaction: 74,
    color: 'hsl(255, 85%, 65%)',
    subCategories: [
      { id: 'family-origin', name: '원가족', members: [
        { id: 'mom', name: '엄마', role: '어머니', lastContact: 9, image: momImg, satisfaction: 72, goal: 'close', 
          mbti: { userInput: 'ISFJ', claimed: 'ESFJ', aiAnalyzed: 'ISFJ', aiConfidence: 87 },
          insight: {
          title: '어머니와의 정기적인 안부 연락',
          description: '연구에 따르면 주 1회 이상 부모님과 통화하는 성인 자녀는 그렇지 않은 경우보다 부모-자녀 관계 만족도가 35% 높습니다.',
          source: 'Journal of Family Psychology',
          activities: ['주말 영상통화 정기화', '맛집 발견하면 사진 공유', '어릴 적 추억 이야기 나누기'],
          tips: ['바쁘더라도 짧게라도 연락하기', '안부만 묻지 말고 엄마 이야기도 들어주기'],
        }},
        { id: 'dad', name: '아빠', role: '아버지', lastContact: 5, image: dadImg, satisfaction: 68, goal: 'regular',
          mbti: { userInput: 'ISTJ', claimed: 'ISTJ', aiAnalyzed: 'INTJ', aiConfidence: 72 },
          insight: {
          title: '아버지와의 관계 재정립 시기',
          description: '성인이 된 후 아버지와의 관계는 새로운 단계로 발전할 수 있어요. 같은 남성으로서 인생 경험을 공유하면 더 깊은 유대감이 형성됩니다.',
          source: 'American Psychological Association',
          activities: ['함께 등산/낚시 가기', '아빠의 젊은 시절 이야기 듣기', '술 한 잔 하며 대화'],
          tips: ['조언보다는 경험 공유 요청하기', '아빠의 취미에 관심 갖기'],
        }},
        { id: 'brother', name: '형', role: '형제', lastContact: 14, image: brotherImg, satisfaction: 55, goal: 'casual',
          mbti: { userInput: 'ESTP', claimed: 'ESTP', aiAnalyzed: 'ESTP', aiConfidence: 88 },
          insight: {
          title: '성인 형제 관계의 재발견',
          description: '성인이 되면 형제 관계는 선택적 관계가 됩니다. 정기적인 연락으로 어린 시절과는 다른 새로운 우정을 만들 수 있어요.',
          activities: ['한 달에 한 번 점심/저녁 약속', '부모님 관련 역할 분담 논의', '서로의 고민 나누기'],
          tips: ['어린 시절 경쟁심은 내려놓기', '형제도 친구가 될 수 있다는 마음'],
        }},
      ]},
      { id: 'family-mine', name: '내 가정', members: [
        { id: 'wife', name: '아내', role: '배우자', lastContact: 0, image: wifeImg, satisfaction: 85, goal: 'priority',
          mbti: { userInput: 'ENFP', claimed: 'ENFP', aiAnalyzed: 'ENFJ', aiConfidence: 78 },
          insight: {
          title: '배우자와의 깊은 대화가 필요한 시기',
          description: '결혼 생활 7년차에는 일상에 매몰되기 쉬워요. 연구에 따르면 이 시기에 주 1회 이상 30분 깊은 대화를 나누는 부부의 만족도가 40% 더 높습니다.',
          source: 'Gottman Institute 2023',
          activities: ['주말 데이트 계획하기', '서로의 꿈 이야기 나누기', '함께 새로운 취미 시작하기'],
          tips: ['비난 대신 "나는~"으로 시작하는 표현 사용', '하루 중 스마트폰 없는 시간 만들기'],
        }},
        { id: 'son', name: '아들', role: '자녀', lastContact: 0, image: sonImg, satisfaction: 90, age: 14, goal: 'priority',
          mbti: { claimed: 'INTP', aiAnalyzed: 'ISTP', aiConfidence: 65 },
          insight: {
          title: '사춘기 자녀와의 관계 황금기',
          description: '14세는 뇌의 전두엽이 급격히 발달하는 시기예요. 하버드 연구에 따르면 이 시기에 아버지와 함께하는 활동이 아이의 자존감과 학업 성취에 결정적 영향을 미칩니다.',
          source: 'Harvard Graduate School of Education',
          activities: ['함께 운동하기 (농구, 축구 등)', '게임 같이 하기', '캠핑/야외 활동', '아이 관심사에 대해 배우기'],
          tips: ['설교보다는 경청하기', '아이의 친구 관계에 관심 갖기', '실패해도 괜찮다는 메시지 전달', '일주일에 1:1 시간 최소 2시간 확보'],
        }},
      ]},
      { id: 'family-extended', name: '확장가족', members: [
        { id: 'father-in-law', name: '장인어른', role: '장인', lastContact: 30, image: fatherInLawImg, satisfaction: 70, goal: 'casual',
          mbti: { userInput: 'ISTJ', aiAnalyzed: 'ISTJ', aiConfidence: 75 } },
        { id: 'mother-in-law', name: '장모님', role: '장모', lastContact: 14, image: motherInLawImg, satisfaction: 75, goal: 'regular',
          mbti: { userInput: 'ESFJ', claimed: 'ESFJ', aiAnalyzed: 'ESFJ', aiConfidence: 85 } },
      ]},
    ],
    members: [],
  },
  {
    id: 'work',
    name: '직장',
    percent: 30,
    satisfaction: 58,
    color: 'hsl(200, 85%, 50%)',
    subCategories: [
      { id: 'work-current', name: '현직', members: [
        { id: 'boss', name: '김부장님', role: '상사', lastContact: 1, image: bossImg, satisfaction: 62, goal: 'regular',
          mbti: { userInput: 'ENTJ', aiAnalyzed: 'ESTJ', aiConfidence: 82 } },
        { id: 'colleague1', name: '이대리', role: '팀원', lastContact: 0, image: colleague1Img, satisfaction: 70, goal: 'regular',
          mbti: { claimed: 'ENFP', aiAnalyzed: 'ESFP', aiConfidence: 70 } },
        { id: 'colleague2', name: '박과장', role: '협업', lastContact: 2, image: colleague2Img, satisfaction: 58, goal: 'casual',
          mbti: { userInput: 'INTJ', aiAnalyzed: 'ISTJ', aiConfidence: 68 } },
      ]},
      { id: 'work-former', name: '전직', members: [
        { id: 'ex-boss', name: '전 팀장님', role: '전 상사', lastContact: 60, image: exBossImg, satisfaction: 55, goal: 'minimal',
          mbti: { userInput: 'ENFJ', aiAnalyzed: 'ENFJ', aiConfidence: 80 } },
      ]},
      { id: 'work-external', name: '외부', members: [
        { id: 'client1', name: '이사님', role: '클라이언트', lastContact: 7, image: clientImg, satisfaction: 65, goal: 'regular',
          mbti: { aiAnalyzed: 'ESTJ', aiConfidence: 62 } },
      ]},
    ],
    members: [],
  },
  {
    id: 'lover',
    name: '연인',
    percent: 15,
    satisfaction: 42,
    color: 'hsl(340, 85%, 60%)',
    subCategories: [
      { id: 'lover-current', name: '현재', members: [
        { id: 'gf', name: '수진', role: '여자친구', lastContact: 21, image: girlfriendImg, satisfaction: 42, goal: 'close',
          mbti: { userInput: 'INFP', claimed: 'INFJ', aiAnalyzed: 'INFP', aiConfidence: 91 },
          insight: {
          title: '연락 공백 해소가 시급해요',
          description: '21일간 연락이 없었어요. 연구에 따르면 연인 사이 2주 이상 의미 있는 대화가 없으면 관계 만족도가 급격히 하락합니다.',
          source: 'Journal of Social and Personal Relationships',
          activities: ['솔직한 대화 시간 갖기', '함께 했던 좋은 추억 떠올리기', '상대방 입장에서 생각해보기'],
          tips: ['변명보다는 진심 어린 사과부터', '앞으로의 계획을 함께 세우기', '작은 것부터 다시 시작하기'],
        }},
      ]},
    ],
    members: [],
  },
  {
    id: 'friend',
    name: '친구',
    percent: 15,
    satisfaction: 61,
    color: 'hsl(160, 70%, 45%)',
    subCategories: [
      { id: 'friend-best', name: '절친', members: [
        { id: 'friend1', name: '민수', role: '베프', lastContact: 7, image: friend1Img, satisfaction: 82, goal: 'close',
          mbti: { userInput: 'ENTP', claimed: 'ENTP', aiAnalyzed: 'ENTP', aiConfidence: 95 } },
      ]},
      { id: 'friend-school', name: '학교 친구', members: [
        { id: 'friend2', name: '지연', role: '대학 동기', lastContact: 12, image: friend2Img, satisfaction: 65, goal: 'casual',
          mbti: { claimed: 'INFJ', aiAnalyzed: 'ISFJ', aiConfidence: 72 } },
      ]},
      { id: 'friend-hobby', name: '취미 친구', members: [
        { id: 'friend3', name: '현우', role: '러닝 크루', lastContact: 20, image: friend3Img, satisfaction: 48, goal: 'regular',
          mbti: { userInput: 'ISTP', aiAnalyzed: 'ISTP', aiConfidence: 88 } },
      ]},
    ],
    members: [],
  },
  {
    id: 'mentor',
    name: '멘토',
    percent: 5,
    satisfaction: 55,
    color: 'hsl(45, 90%, 55%)',
    subCategories: [
      { id: 'mentor-academic', name: '학교', members: [
        { id: 'professor', name: '교수님', role: '지도교수', lastContact: 30, image: mentorImg, satisfaction: 55, goal: 'minimal',
          mbti: { userInput: 'INTP', aiAnalyzed: 'INTJ', aiConfidence: 78 } },
      ]},
      { id: 'mentor-work', name: '직장', members: [
        { id: 'senior1', name: '김선배', role: '직장 선배', lastContact: 45, image: seniorImg, satisfaction: 60, goal: 'casual',
          mbti: { userInput: 'ESFJ', aiAnalyzed: 'ENFJ', aiConfidence: 74 } },
      ]},
    ],
    members: [],
  },
  {
    id: 'social',
    name: '사회',
    percent: 5,
    satisfaction: 65,
    color: 'hsl(180, 60%, 45%)',
    subCategories: [
      { id: 'social-network', name: '네트워크', members: [
        { id: 'network1', name: '박대표', role: '업계 인맥', lastContact: 30, image: networkImg, satisfaction: 60, goal: 'casual',
          mbti: { aiAnalyzed: 'ENTJ', aiConfidence: 70 } },
      ]},
      { id: 'social-community', name: '커뮤니티', members: [
        { id: 'community1', name: '독서모임 회장', role: '모임장', lastContact: 7, image: communityImg, satisfaction: 75, goal: 'regular',
          mbti: { claimed: 'ENFJ', aiAnalyzed: 'ENFJ', aiConfidence: 90 } },
      ]},
    ],
    members: [],
  },
  {
    id: 'archive',
    name: '과거',
    percent: 5,
    satisfaction: 40,
    color: 'hsl(0, 0%, 50%)',
    subCategories: [
      { id: 'archive-ex', name: '전 연인', members: [] },
      { id: 'archive-lost', name: '연락 끊긴', members: [
        { id: 'lost1', name: '영수', role: '고교 친구', lastContact: 365, image: lostImg, satisfaction: 30, goal: 'minimal',
          mbti: { userInput: 'ESFP', aiAnalyzed: 'ESFP', aiConfidence: 65 } },
      ]},
    ],
    members: [],
  },
];

export const notifications: Notification[] = [
  {
    id: 'n1',
    groupId: 'family',
    icon: 'mail',
    message: '엄마와 연락한 지 9일이 지났어요. 지금 한 마디가 가장 효과적이에요.',
    cta: '문자 생성',
    ctaAction: 'generate_message',
    timestamp: '9일 전',
    priority: 'high'
  },
  {
    id: 'n2',
    groupId: 'lover',
    icon: 'heart',
    message: '여자친구와 마지막 데이트가 3주 전이에요. 이번 주가 적기예요.',
    cta: '일정 잡기',
    ctaAction: 'schedule',
    timestamp: '오늘',
    priority: 'high'
  },
  {
    id: 'n3',
    groupId: 'mentor',
    icon: 'book-open',
    message: '교수님께 근황 공유를 보내기 좋은 시점이에요.',
    cta: '문자 생성',
    ctaAction: 'generate_message',
    timestamp: '오늘',
    priority: 'medium'
  },
  {
    id: 'n4',
    groupId: 'family',
    icon: 'bar-chart',
    message: '가족 목표 비율 40% 대비 이번 주 22%에 머물렀어요.',
    cta: '추천 보기',
    ctaAction: 'view_recommendation',
    timestamp: '오늘',
    priority: 'low'
  },
  {
    id: 'n5',
    groupId: 'friend',
    icon: 'gift',
    message: '민수의 생일이 다음 주예요. 미리 축하 메시지를 준비해볼까요?',
    cta: '메시지 준비',
    ctaAction: 'generate_message',
    timestamp: '오늘',
    priority: 'medium'
  },
  {
    id: 'n6',
    groupId: 'work',
    icon: 'mail',
    message: '김부장님께 프로젝트 진행 상황을 공유하면 신뢰도가 올라가요.',
    cta: '보고서 작성',
    ctaAction: 'generate_message',
    timestamp: '2일 전',
    priority: 'medium'
  },
  {
    id: 'n7',
    groupId: 'family',
    icon: 'heart',
    message: '아빠와 통화한 지 5일째예요. 짧은 안부 전화 어때요?',
    cta: '전화하기',
    ctaAction: 'call',
    timestamp: '5일 전',
    priority: 'medium'
  },
  {
    id: 'n8',
    groupId: 'friend',
    icon: 'mail',
    message: '현우가 요즘 힘들어하는 것 같아요. 응원 메시지를 보내볼까요?',
    cta: '문자 생성',
    ctaAction: 'generate_message',
    timestamp: '오늘',
    priority: 'high'
  },
  {
    id: 'n9',
    groupId: 'lover',
    icon: 'gift',
    message: '연인 관계 만족도가 42%로 낮아요. 작은 서프라이즈를 준비해보세요.',
    cta: '아이디어 보기',
    ctaAction: 'view_recommendation',
    timestamp: '오늘',
    priority: 'high'
  },
  {
    id: 'n10',
    groupId: 'work',
    icon: 'bar-chart',
    message: '이번 주 직장 관계에 48%의 시간을 썼어요. 균형을 맞춰보세요.',
    cta: '분석 보기',
    ctaAction: 'view_recommendation',
    timestamp: '오늘',
    priority: 'low'
  }
];

export interface UpcomingEvent {
  id: string;
  personId: string;
  personName: string;
  groupId: string;
  type: 'birthday' | 'anniversary' | 'meeting' | 'reminder' | 'custom';
  title: string;
  date: Date;
  daysUntil: number;
  note?: string;
}

export const upcomingEvents: UpcomingEvent[] = [
  {
    id: 'e1',
    personId: 'friend1',
    personName: '민수',
    groupId: 'friend',
    type: 'birthday',
    title: '민수 생일',
    date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    daysUntil: 5,
    note: '좋아하는 위스키 선물 준비하기',
  },
  {
    id: 'e2',
    personId: 'gf',
    personName: '수진',
    groupId: 'lover',
    type: 'anniversary',
    title: '100일 기념일',
    date: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
    daysUntil: 12,
    note: '레스토랑 예약 완료',
  },
  {
    id: 'e3',
    personId: 'mom',
    personName: '엄마',
    groupId: 'family',
    type: 'birthday',
    title: '엄마 생일',
    date: new Date(Date.now() + 23 * 24 * 60 * 60 * 1000),
    daysUntil: 23,
    note: '건강검진 선물 고려 중',
  },
  {
    id: 'e4',
    personId: 'mentor',
    personName: '교수님',
    groupId: 'mentor',
    type: 'meeting',
    title: '교수님 미팅',
    date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    daysUntil: 3,
    note: '논문 진행상황 공유',
  },
  {
    id: 'e5',
    personId: 'wife',
    personName: '아내',
    groupId: 'family',
    type: 'anniversary',
    title: '결혼기념일',
    date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
    daysUntil: 45,
  },
  {
    id: 'e6',
    personId: 'boss',
    personName: '김부장님',
    groupId: 'work',
    type: 'reminder',
    title: '분기 보고 미팅',
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    daysUntil: 7,
    note: '성과 자료 준비',
  },
  {
    id: 'e7',
    personId: 'dad',
    personName: '아빠',
    groupId: 'family',
    type: 'custom',
    title: '아빠 정년퇴직',
    date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    daysUntil: 60,
    note: '가족 파티 계획하기',
  },
  {
    id: 'e8',
    personId: 'friend2',
    personName: '현우',
    groupId: 'friend',
    type: 'meeting',
    title: '현우 만남',
    date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    daysUntil: 2,
    note: '강남역에서',
  },
];

export const heroMessages = [
  "연인 관계에 관심이 필요해요",
  "엄마에게 연락할 타이밍이에요",
  "가족 비중이 목표보다 낮아요",
  "이번 주 관계 균형: 양호"
];

export const quickPrompts = [
  "지금 연락해도 될까?",
  "말투를 더 다정하게",
  "사과 메시지 초안",
  "명절 안부 문구 추천"
];

export const demoChat: ChatMessage[] = [
  {
    id: 'c1',
    role: 'user',
    content: '@엄마 요즘 연락이 뜸한데 어떤 말로 시작하면 좋을까?',
    tags: ['엄마']
  },
  {
    id: 'c2',
    role: 'assistant',
    content: '엄마와 오랜만에 연락하는 거라면, 따뜻하고 자연스러운 인사로 시작해보세요:\n\n"엄마, 요즘 날씨가 추워졌는데 건강은 어떠세요? 갑자기 엄마 생각이 나서 연락드려요."'
  },
  {
    id: 'c3',
    role: 'user',
    content: '조금 더 짧게 해줄 수 있어?'
  },
  {
    id: 'c4',
    role: 'assistant',
    content: '"엄마, 요즘 건강은 어떠세요? 갑자기 보고 싶어서요."'
  }
];

export const mentionOptions = [
  { id: 'mom', name: '엄마', type: 'person' },
  { id: 'dad', name: '아빠', type: 'person' },
  { id: 'gf', name: '여자친구', type: 'person' },
  { id: 'professor', name: '교수님', type: 'person' },
  { id: 'family', name: '가족', type: 'group' },
  { id: 'work', name: '직장', type: 'group' },
  { id: 'friend', name: '친구', type: 'group' },
];

export function getStatusFromSatisfaction(satisfaction: number): 'OK' | 'Attention' | 'Risk' {
  if (satisfaction >= 70) return 'OK';
  if (satisfaction >= 40) return 'Attention';
  return 'Risk';
}

export function getStatusColor(status: 'OK' | 'Attention' | 'Risk'): string {
  switch (status) {
    case 'OK': return 'text-green-500';
    case 'Attention': return 'text-amber-500';
    case 'Risk': return 'text-red-500';
  }
}

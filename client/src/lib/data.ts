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

export interface Person {
  id: string;
  name: string;
  role: string;
  lastContact?: number;
  image?: string;
  satisfaction?: number;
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
        { id: 'mom', name: '엄마', role: '어머니', lastContact: 9, image: momImg, satisfaction: 72 },
        { id: 'dad', name: '아빠', role: '아버지', lastContact: 5, image: dadImg, satisfaction: 68 },
        { id: 'brother', name: '형', role: '형제', lastContact: 14, image: brotherImg, satisfaction: 55 },
      ]},
      { id: 'family-mine', name: '내 가정', members: [
        { id: 'wife', name: '아내', role: '배우자', lastContact: 0, image: wifeImg, satisfaction: 85 },
        { id: 'son', name: '아들', role: '자녀', lastContact: 0, image: sonImg, satisfaction: 90 },
      ]},
      { id: 'family-extended', name: '확장가족', members: [
        { id: 'father-in-law', name: '장인어른', role: '장인', lastContact: 30, image: fatherInLawImg, satisfaction: 70 },
        { id: 'mother-in-law', name: '장모님', role: '장모', lastContact: 14, image: motherInLawImg, satisfaction: 75 },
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
        { id: 'boss', name: '김부장님', role: '상사', lastContact: 1, image: bossImg, satisfaction: 62 },
        { id: 'colleague1', name: '이대리', role: '팀원', lastContact: 0, image: colleague1Img, satisfaction: 70 },
        { id: 'colleague2', name: '박과장', role: '협업', lastContact: 2, image: colleague2Img, satisfaction: 58 },
      ]},
      { id: 'work-former', name: '전직', members: [
        { id: 'ex-boss', name: '전 팀장님', role: '전 상사', lastContact: 60, image: exBossImg, satisfaction: 55 },
      ]},
      { id: 'work-external', name: '외부', members: [
        { id: 'client1', name: '이사님', role: '클라이언트', lastContact: 7, image: clientImg, satisfaction: 65 },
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
        { id: 'gf', name: '수진', role: '여자친구', lastContact: 21, image: girlfriendImg, satisfaction: 42 },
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
        { id: 'friend1', name: '민수', role: '베프', lastContact: 7, image: friend1Img, satisfaction: 82 },
      ]},
      { id: 'friend-school', name: '학교 친구', members: [
        { id: 'friend2', name: '지연', role: '대학 동기', lastContact: 12, image: friend2Img, satisfaction: 65 },
      ]},
      { id: 'friend-hobby', name: '취미 친구', members: [
        { id: 'friend3', name: '현우', role: '러닝 크루', lastContact: 20, image: friend3Img, satisfaction: 48 },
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
        { id: 'professor', name: '교수님', role: '지도교수', lastContact: 30, image: mentorImg, satisfaction: 55 },
      ]},
      { id: 'mentor-work', name: '직장', members: [
        { id: 'senior1', name: '김선배', role: '직장 선배', lastContact: 45, image: seniorImg, satisfaction: 60 },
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
        { id: 'network1', name: '박대표', role: '업계 인맥', lastContact: 30, image: networkImg, satisfaction: 60 },
      ]},
      { id: 'social-community', name: '커뮤니티', members: [
        { id: 'community1', name: '독서모임 회장', role: '모임장', lastContact: 7, image: communityImg, satisfaction: 75 },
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
        { id: 'lost1', name: '영수', role: '고교 친구', lastContact: 365, image: lostImg, satisfaction: 30 },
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

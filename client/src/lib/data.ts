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
          mbti: { userInput: 'ISTJ', aiAnalyzed: 'ISTJ', aiConfidence: 75 },
          insight: {
            title: '사위로서 신뢰 쌓기',
            description: 'ISTJ 성향의 장인어른은 말보다 행동으로 신뢰를 판단해요. 꾸준하고 성실한 모습이 가장 좋은 인상을 남깁니다.',
            source: 'Family Relations Journal',
            activities: ['명절에 직접 안부 전화드리기', '장인어른 취미에 관심 표현하기', '가족 행사에 적극 참여하기'],
            tips: ['약속은 반드시 지키기', '아내를 잘 챙기는 모습 보여드리기', '과한 친밀감보다 예의 바른 태도'],
          }},
        { id: 'mother-in-law', name: '장모님', role: '장모', lastContact: 14, image: motherInLawImg, satisfaction: 75, goal: 'regular',
          mbti: { userInput: 'ESFJ', claimed: 'ESFJ', aiAnalyzed: 'ESFJ', aiConfidence: 85 },
          insight: {
            title: '장모님과의 따뜻한 관계 유지',
            description: 'ESFJ 성향의 장모님은 가족의 화합과 정서적 교류를 중시해요. 진심 어린 관심과 소소한 연락이 큰 감동이 됩니다.',
            source: 'Journal of Marriage and Family',
            activities: ['안부 문자 정기적으로 보내기', '맛있는 음식 나눠드리기', '손주/아이들 사진 공유하기'],
            tips: ['아내 칭찬을 자주 해드리기', '건강 걱정해드리는 말씀 전하기', '기념일 챙기기'],
          }},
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
          mbti: { userInput: 'ENTJ', aiAnalyzed: 'ESTJ', aiConfidence: 82 },
          insight: {
            title: '상사와의 전략적 관계 구축',
            description: 'ENTJ/ESTJ 성향의 상사는 결과와 효율을 중시해요. 명확한 커뮤니케이션과 신뢰할 수 있는 업무 처리가 핵심입니다.',
            source: 'Harvard Business Review',
            activities: ['주간 업무 진행상황 정기 보고', '회의 전 아젠다 미리 공유', '프로젝트 이슈 선제적 공유'],
            tips: ['문제보다 해결책 중심으로 보고하기', '약속한 데드라인 반드시 지키기', '결론부터 말하고 배경 설명하기'],
          }},
        { id: 'colleague1', name: '이대리', role: '팀원', lastContact: 0, image: colleague1Img, satisfaction: 70, goal: 'regular',
          mbti: { claimed: 'ENFP', aiAnalyzed: 'ESFP', aiConfidence: 70 },
          insight: {
            title: '동료와의 협력 관계 강화',
            description: 'ENFP/ESFP 성향의 동료는 자유로운 분위기와 인정받는 느낌을 중요시해요. 격려와 칭찬이 큰 동기부여가 됩니다.',
            source: 'Workplace Psychology Today',
            activities: ['점심 같이 먹으며 소통하기', '좋은 아이디어에 적극 호응하기', '협업 프로젝트에서 역할 인정해주기'],
            tips: ['딱딱한 피드백보다 긍정적 표현 먼저', '창의적 의견 경청하기', '업무 외 관심사도 물어보기'],
          }},
        { id: 'colleague2', name: '박과장', role: '협업', lastContact: 2, image: colleague2Img, satisfaction: 58, goal: 'casual',
          mbti: { userInput: 'INTJ', aiAnalyzed: 'ISTJ', aiConfidence: 68 },
          insight: {
            title: '협업 관계 개선이 필요해요',
            description: 'INTJ/ISTJ 성향은 논리와 체계를 중시해요. 명확하고 구조화된 소통이 협업 만족도를 높입니다.',
            source: 'Journal of Organizational Behavior',
            activities: ['협업 시 역할과 기대치 명확히 하기', '문서화된 커뮤니케이션 활용', '정기적인 진행상황 공유'],
            tips: ['감정적 표현보다 사실 중심 대화', '충분한 준비 시간 제공하기', '전문성 인정해주기'],
          }},
      ]},
      { id: 'work-former', name: '전직', members: [
        { id: 'ex-boss', name: '전 팀장님', role: '전 상사', lastContact: 60, image: exBossImg, satisfaction: 55, goal: 'minimal',
          mbti: { userInput: 'ENFJ', aiAnalyzed: 'ENFJ', aiConfidence: 80 },
          insight: {
            title: '소중한 네트워크 유지하기',
            description: '전 직장 관계는 커리어에서 중요한 자산이에요. ENFJ 성향의 전 상사는 관계 지향적이라 가끔 연락해도 따뜻하게 받아줄 거예요.',
            source: 'LinkedIn Career Insights',
            activities: ['분기에 한 번 안부 메시지 보내기', '업계 소식이나 좋은 글 공유하기', '경조사 챙기기'],
            tips: ['부담 없이 가벼운 근황 공유', '도움 요청보다 안부 위주로', '감사한 마음 표현하기'],
          }},
      ]},
      { id: 'work-external', name: '외부', members: [
        { id: 'client1', name: '이사님', role: '클라이언트', lastContact: 7, image: clientImg, satisfaction: 65, goal: 'regular',
          mbti: { aiAnalyzed: 'ESTJ', aiConfidence: 62 },
          insight: {
            title: '클라이언트 신뢰 구축',
            description: 'ESTJ 성향의 클라이언트는 전문성과 신뢰성을 중시해요. 약속 이행과 투명한 소통이 장기적 관계의 핵심입니다.',
            source: 'Customer Relationship Management Journal',
            activities: ['정기적인 진행상황 업데이트', '이슈 발생 시 선제적 공유', '미팅 후 요약 메일 발송'],
            tips: ['과잉 약속 피하기', '문제 발생 시 대안과 함께 보고', '업계 트렌드 정보 공유하기'],
          }},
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
          mbti: { userInput: 'ENTP', claimed: 'ENTP', aiAnalyzed: 'ENTP', aiConfidence: 95 },
          insight: {
            title: '절친과의 깊은 우정 유지하기',
            description: 'ENTP 성향의 친구는 지적 대화와 새로운 아이디어를 즐겨요. 서로의 성장을 응원하는 관계가 오래 지속됩니다.',
            source: 'Journal of Friendship Studies',
            activities: ['정기적인 술자리/카페 모임', '서로의 고민 나누기', '새로운 취미나 경험 함께하기'],
            tips: ['바쁘더라도 연락 먼저 하기', '중요한 일에 진심으로 응원하기', '솔직하되 배려하는 피드백'],
          }},
      ]},
      { id: 'friend-school', name: '학교 친구', members: [
        { id: 'friend2', name: '지연', role: '대학 동기', lastContact: 12, image: friend2Img, satisfaction: 65, goal: 'casual',
          mbti: { claimed: 'INFJ', aiAnalyzed: 'ISFJ', aiConfidence: 72 },
          insight: {
            title: '학창시절 인연 이어가기',
            description: 'INFJ/ISFJ 성향의 친구는 깊고 의미 있는 관계를 선호해요. 자주 만나지 않아도 진정성 있는 대화가 관계를 유지합니다.',
            source: 'Social Psychology Quarterly',
            activities: ['분기별 동기 모임 참석', '기념일에 축하 메시지 보내기', '근황 공유하기'],
            tips: ['양보다 질 높은 대화 나누기', '어려울 때 먼저 손 내밀기', '추억 이야기로 유대감 강화'],
          }},
      ]},
      { id: 'friend-hobby', name: '취미 친구', members: [
        { id: 'friend3', name: '현우', role: '러닝 크루', lastContact: 20, image: friend3Img, satisfaction: 48, goal: 'regular',
          mbti: { userInput: 'ISTP', aiAnalyzed: 'ISTP', aiConfidence: 88 },
          insight: {
            title: '취미 활동 함께 재개하기',
            description: '20일간 연락이 없었어요. ISTP 성향은 함께 활동하며 자연스럽게 친해지는 타입이에요. 러닝 일정을 다시 잡아보세요.',
            source: 'Leisure Sciences Journal',
            activities: ['주말 러닝 일정 잡기', '새로운 러닝 코스 제안하기', '러닝 후 식사 함께하기'],
            tips: ['활동 중심으로 만남 제안', '과한 개인적 질문보다 취미 이야기', '꾸준함이 신뢰를 쌓음'],
          }},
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
          mbti: { userInput: 'INTP', aiAnalyzed: 'INTJ', aiConfidence: 78 },
          insight: {
            title: '학문적 멘토와의 관계 유지',
            description: 'INTP/INTJ 성향의 교수님은 지적 호기심과 깊이 있는 대화를 좋아해요. 근황 공유와 함께 배움에 대한 감사를 표현해보세요.',
            source: 'Academic Mentorship Journal',
            activities: ['분기별 근황 메일 보내기', '연구나 업무 성과 공유하기', '조언 구하기'],
            tips: ['바쁘신 시간 고려하여 간결하게', '구체적인 질문으로 대화 시작', '감사한 마음 표현하기'],
          }},
      ]},
      { id: 'mentor-work', name: '직장', members: [
        { id: 'senior1', name: '김선배', role: '직장 선배', lastContact: 45, image: seniorImg, satisfaction: 60, goal: 'casual',
          mbti: { userInput: 'ESFJ', aiAnalyzed: 'ENFJ', aiConfidence: 74 },
          insight: {
            title: '선배와의 인연 소중히 하기',
            description: 'ESFJ/ENFJ 성향의 선배는 후배를 챙기는 것을 즐거워해요. 가끔 연락드리면 기꺼이 조언해주실 거예요.',
            source: 'Professional Mentoring Guide',
            activities: ['명절/기념일 인사 드리기', '커리어 고민 조언 구하기', '업계 동향 공유하기'],
            tips: ['근황 공유로 대화 시작', '조언에 대한 피드백 전달하기', '감사한 마음 자주 표현'],
          }},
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
          mbti: { aiAnalyzed: 'ENTJ', aiConfidence: 70 },
          insight: {
            title: '전문 네트워크 관리하기',
            description: 'ENTJ 성향의 업계 인맥은 상호 이익이 되는 관계를 중시해요. 가치 있는 정보 공유가 관계 유지의 핵심입니다.',
            source: 'Professional Networking Quarterly',
            activities: ['업계 뉴스/트렌드 공유하기', '소개 기회 만들어주기', '행사에서 만나면 인사하기'],
            tips: ['도움 요청보다 먼저 가치 제공', '간결하고 명확한 소통', '감사 표현 잊지 않기'],
          }},
      ]},
      { id: 'social-community', name: '커뮤니티', members: [
        { id: 'community1', name: '독서모임 회장', role: '모임장', lastContact: 7, image: communityImg, satisfaction: 75, goal: 'regular',
          mbti: { claimed: 'ENFJ', aiAnalyzed: 'ENFJ', aiConfidence: 90 },
          insight: {
            title: '커뮤니티 활동 적극 참여',
            description: 'ENFJ 성향의 모임장은 구성원들의 적극적인 참여를 높이 평가해요. 꾸준한 참석과 기여가 좋은 관계로 이어집니다.',
            source: 'Community Building Journal',
            activities: ['정기 모임 참석하기', '책 추천이나 의견 공유하기', '모임 운영 도움 제안하기'],
            tips: ['모임 분위기에 긍정적 에너지 더하기', '다른 멤버들과도 교류하기', '회장님 노력에 감사 표현'],
          }},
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
          mbti: { userInput: 'ESFP', aiAnalyzed: 'ESFP', aiConfidence: 65 },
          insight: {
            title: '오래된 인연 다시 잇기',
            description: '1년간 연락이 없었지만, ESFP 성향의 친구는 과거를 잘 담아두지 않아요. 가볍게 연락하면 반갑게 맞아줄 가능성이 높습니다.',
            source: 'Social Reconnection Studies',
            activities: ['SNS로 가볍게 안부 보내기', '동창 모임 소식 공유하기', '우연히 생각났다며 연락하기'],
            tips: ['부담 없이 가벼운 인사로 시작', '과거 일에 대한 언급은 피하기', '재회 기대치 낮추기'],
          }},
      ]},
    ],
    members: [],
  },
];

export const notifications: Notification[] = [
  // ===== 1. 관계 유지 알림 (기본) =====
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
    groupId: 'family',
    icon: 'phone',
    message: '아빠와 통화한 지 5일째예요. 짧은 안부 전화 어때요?',
    cta: '전화하기',
    ctaAction: 'call',
    timestamp: '5일 전',
    priority: 'medium'
  },
  {
    id: 'n3',
    groupId: 'mentor',
    icon: 'book-open',
    message: '교수님과의 관계가 점점 "관심 필요" 단계로 이동 중이에요.',
    cta: '근황 공유',
    ctaAction: 'generate_message',
    timestamp: '오늘',
    priority: 'medium'
  },
  {
    id: 'n4',
    groupId: 'friend',
    icon: 'users',
    message: '요즘 동생과의 연락 빈도가 평소보다 줄어들고 있어요.',
    cta: '연락하기',
    ctaAction: 'generate_message',
    timestamp: '3일 전',
    priority: 'low'
  },
  
  // ===== 2. 목표 대비 괴리 알림 (핵심) =====
  {
    id: 'n5',
    groupId: 'family',
    icon: 'bar-chart',
    message: '가족을 40%로 설정했지만, 지난 2주는 18%에 머물렀어요.',
    cta: '균형 맞추기',
    ctaAction: 'view_recommendation',
    timestamp: '오늘',
    priority: 'high'
  },
  {
    id: 'n6',
    groupId: 'lover',
    icon: 'target',
    message: '연인으로서의 행동 지표가 이번 주에 30% 감소했어요.',
    cta: '개선 방법',
    ctaAction: 'view_recommendation',
    timestamp: '오늘',
    priority: 'high'
  },
  {
    id: 'n7',
    groupId: 'family',
    icon: 'compass',
    message: '지금의 선택들이 "가정적인 아빠"라는 목표와 조금 멀어졌어요.',
    cta: '돌아보기',
    ctaAction: 'view_recommendation',
    timestamp: '1일 전',
    priority: 'medium'
  },
  {
    id: 'n8',
    groupId: 'work',
    icon: 'bar-chart',
    message: '이번 주 직장 관계에 48%의 시간을 썼어요. 다른 관계도 챙겨보세요.',
    cta: '분석 보기',
    ctaAction: 'view_recommendation',
    timestamp: '오늘',
    priority: 'low'
  },
  
  // ===== 3. 행동 제안 알림 (Actionable) =====
  {
    id: 'n9',
    groupId: 'family',
    icon: 'send',
    message: '지금 엄마에게 "수고 많으셨어요" 한 마디 보내면 좋아요.',
    cta: '바로 보내기',
    ctaAction: 'generate_message',
    timestamp: '오늘',
    priority: 'high'
  },
  {
    id: 'n10',
    groupId: 'lover',
    icon: 'calendar',
    message: '여자친구와 마지막 데이트가 3주 전이에요. 이번 주가 적기예요.',
    cta: '일정 잡기',
    ctaAction: 'schedule',
    timestamp: '오늘',
    priority: 'high'
  },
  {
    id: 'n11',
    groupId: 'mentor',
    icon: 'mail',
    message: '교수님께 근황 공유를 보내기 좋은 시점이에요.',
    cta: '문자 생성',
    ctaAction: 'generate_message',
    timestamp: '오늘',
    priority: 'medium'
  },
  {
    id: 'n12',
    groupId: 'work',
    icon: 'briefcase',
    message: '김부장님께 프로젝트 진행 상황을 공유하면 신뢰도가 올라가요.',
    cta: '보고 작성',
    ctaAction: 'generate_message',
    timestamp: '2일 전',
    priority: 'medium'
  },
  
  // ===== 4. 답장 미루기 방지 알림 =====
  {
    id: 'n13',
    groupId: 'friend',
    icon: 'clock',
    message: '민수에게 아직 답장하지 않은 메시지가 있어요 (2일 전).',
    cta: '답장 준비',
    ctaAction: 'generate_message',
    timestamp: '2일 전',
    priority: 'high'
  },
  {
    id: 'n14',
    groupId: 'work',
    icon: 'message-circle',
    message: '이사님 메시지에 답장이 늦어지고 있어요. 지금 보내도 늦지 않아요.',
    cta: '답장하기',
    ctaAction: 'generate_message',
    timestamp: '1일 전',
    priority: 'medium'
  },
  {
    id: 'n15',
    groupId: 'family',
    icon: 'reply',
    message: '형에게 이 톤으로 답장하면 무리 없을 것 같아요.',
    cta: '추천 답장',
    ctaAction: 'generate_message',
    timestamp: '오늘',
    priority: 'low'
  },
  
  // ===== 5. 관계 위험 신호 알림 (AI 기반) =====
  {
    id: 'n16',
    groupId: 'lover',
    icon: 'alert-triangle',
    message: '연인 관계에서 거리감이 커지고 있어요. 작은 관심이 필요해요.',
    cta: '해결책 보기',
    ctaAction: 'view_recommendation',
    timestamp: '오늘',
    priority: 'high'
  },
  {
    id: 'n17',
    groupId: 'friend',
    icon: 'alert-circle',
    message: '현우와의 대화에서 최근 부정 표현이 늘고 있어요.',
    cta: '분석 보기',
    ctaAction: 'view_recommendation',
    timestamp: '오늘',
    priority: 'high'
  },
  {
    id: 'n18',
    groupId: 'lover',
    icon: 'trending-down',
    message: '지금 방식이 계속되면 관계 만족도가 하락할 가능성이 있어요.',
    cta: '조언 받기',
    ctaAction: 'view_recommendation',
    timestamp: '1일 전',
    priority: 'high'
  },
  
  // ===== 6. 중요한 날 대비 알림 =====
  {
    id: 'n19',
    groupId: 'friend',
    icon: 'gift',
    message: '민수의 생일이 다음 주예요. 미리 축하 메시지를 준비해볼까요?',
    cta: '메시지 준비',
    ctaAction: 'generate_message',
    timestamp: '오늘',
    priority: 'medium'
  },
  {
    id: 'n20',
    groupId: 'family',
    icon: 'cake',
    message: '장모님 생신까지 3일 남았어요. 선물을 준비해보세요.',
    cta: '선물 추천',
    ctaAction: 'view_recommendation',
    timestamp: '오늘',
    priority: 'high'
  },
  {
    id: 'n21',
    groupId: 'family',
    icon: 'calendar',
    message: '설날 전에 연락하면 관계 점수가 크게 상승해요.',
    cta: '인사 준비',
    ctaAction: 'generate_message',
    timestamp: '3일 전',
    priority: 'medium'
  },
  {
    id: 'n22',
    groupId: 'lover',
    icon: 'heart',
    message: '100일 기념일이 2주 뒤예요. 특별한 계획을 세워볼까요?',
    cta: '아이디어',
    ctaAction: 'view_recommendation',
    timestamp: '오늘',
    priority: 'medium'
  },
  
  // ===== 7. 감정 체크 질문 알림 =====
  {
    id: 'n23',
    groupId: 'family',
    icon: 'help-circle',
    message: '요즘 엄마와의 관계는 어떤가요? 😊편안함 😐보통 😕거리감',
    cta: '응답하기',
    ctaAction: 'answer_question',
    timestamp: '오늘',
    priority: 'low'
  },
  {
    id: 'n24',
    groupId: 'lover',
    icon: 'heart',
    message: '수진이와의 관계에서 요즘 느끼는 감정은 어떤가요?',
    cta: '체크하기',
    ctaAction: 'answer_question',
    timestamp: '오늘',
    priority: 'medium'
  },
  {
    id: 'n25',
    groupId: 'work',
    icon: 'users',
    message: '직장 동료들과의 관계에서 스트레스를 느끼고 있나요?',
    cta: '응답하기',
    ctaAction: 'answer_question',
    timestamp: '오늘',
    priority: 'low'
  },
  
  // ===== 8. 하루 회고 알림 =====
  {
    id: 'n26',
    groupId: 'general',
    icon: 'sunset',
    message: '오늘 가장 잘 챙긴 관계는 누구였나요?',
    cta: '회고하기',
    ctaAction: 'reflection',
    timestamp: '저녁',
    priority: 'low'
  },
  {
    id: 'n27',
    groupId: 'general',
    icon: 'moon',
    message: '오늘 놓친 관계가 있다면 누구인가요? 내일 챙겨보세요.',
    cta: '기록하기',
    ctaAction: 'reflection',
    timestamp: '저녁',
    priority: 'low'
  },
  {
    id: 'n28',
    groupId: 'general',
    icon: 'sun',
    message: '내일 한 사람만 더 잘 챙긴다면 누구일까요?',
    cta: '계획하기',
    ctaAction: 'reflection',
    timestamp: '저녁',
    priority: 'low'
  },
  
  // ===== 9. 관계 리워드 알림 =====
  {
    id: 'n29',
    groupId: 'family',
    icon: 'trophy',
    message: '이번 주 가족 관계 지수가 12% 상승했어요! 잘하고 있어요 👏',
    cta: '성과 보기',
    ctaAction: 'view_achievement',
    timestamp: '오늘',
    priority: 'medium'
  },
  {
    id: 'n30',
    groupId: 'lover',
    icon: 'award',
    message: '연인 관계 관리 목표를 3주 연속 달성했어요! 🎉',
    cta: '축하받기',
    ctaAction: 'view_achievement',
    timestamp: '오늘',
    priority: 'medium'
  },
  {
    id: 'n31',
    groupId: 'family',
    icon: 'star',
    message: '오늘 당신은 "좋은 아들" 역할을 잘 해냈어요 ⭐',
    cta: '기록 보기',
    ctaAction: 'view_achievement',
    timestamp: '오늘',
    priority: 'low'
  },
  {
    id: 'n32',
    groupId: 'friend',
    icon: 'zap',
    message: '민수와의 관계 만족도가 82%로 최고치를 기록했어요!',
    cta: '유지 팁',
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

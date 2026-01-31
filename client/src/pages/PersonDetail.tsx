import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, Phone, MessageCircle, Calendar, Gift, Heart, 
  Sparkles, Target, Lightbulb, Clock, TrendingUp, TrendingDown,
  Edit2, MoreHorizontal, Bell, Star, Send, Bot
} from 'lucide-react';
import { relationshipGroups, relationshipGoalLabels } from '@/lib/data';
import type { Person, RelationshipGoal } from '@/lib/data';

interface PersonDetailProps {
  personId: string;
  onBack: () => void;
}

const tabs = [
  { id: 'overview', label: '개요' },
  { id: 'history', label: '히스토리' },
  { id: 'insights', label: '인사이트' },
];

const contactHistory = [
  { id: 1, type: 'call', date: '2026-01-22', duration: '15분', note: '안부 전화' },
  { id: 2, type: 'message', date: '2026-01-15', note: '생신 축하 메시지' },
  { id: 3, type: 'visit', date: '2026-01-01', note: '설날 방문' },
  { id: 4, type: 'call', date: '2025-12-25', duration: '10분', note: '크리스마스 인사' },
  { id: 5, type: 'gift', date: '2025-12-20', note: '생신 선물 전달' },
];

export default function PersonDetail({ personId, onBack }: PersonDetailProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedGoal, setSelectedGoal] = useState<RelationshipGoal | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [chatResponse, setChatResponse] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);

  const handleAskAI = () => {
    if (!chatInput.trim()) return;
    
    setIsTyping(true);
    setChatResponse(null);
    
    setTimeout(() => {
      const responses: Record<string, string> = {
        'mom': `엄마와의 관계에서 "${chatInput}"에 대해 답변드릴게요.\n\n주 1회 이상 통화하면 관계 만족도가 35% 높아져요. 바쁘더라도 짧게라도 안부를 전해보세요.`,
        'dad': `아빠와의 관계에서 "${chatInput}"에 대한 조언이에요.\n\n같은 남성으로서 인생 경험을 공유하면 더 깊은 유대감이 형성됩니다. 함께 등산이나 술 한 잔을 제안해보세요.`,
        'son': `14세 사춘기 아들과의 관계에서 "${chatInput}"에 대해 알려드릴게요.\n\n이 시기에는 설교보다 경청이 중요해요. 아이의 관심사에 진심으로 관심을 보여주세요.`,
        'wife': `배우자와의 관계에서 "${chatInput}"에 대한 답변이에요.\n\n주 1회 30분 이상 깊은 대화를 나누는 부부의 만족도가 40% 더 높아요.`,
        'gf': `연인 관계에서 "${chatInput}"에 대해 조언드릴게요.\n\n21일간 연락이 없었어요. 지금 솔직한 대화가 필요한 시점이에요. 변명보다 진심 어린 사과로 시작해보세요.`,
      };
      
      setChatResponse(responses[personId] || `"${chatInput}"에 대해 답변드릴게요.\n\n이 관계에서 가장 중요한 건 진심을 담아 소통하는 거예요. 정기적인 연락으로 관계를 유지해보세요.`);
      setIsTyping(false);
      setChatInput('');
    }, 1200);
  };

  const findPerson = (): { person: Person; color: string } | null => {
    for (const group of relationshipGroups) {
      for (const subCat of group.subCategories) {
        const person = subCat.members.find(m => m.id === personId);
        if (person) return { person, color: group.color };
      }
      const person = group.members.find(m => m.id === personId);
      if (person) return { person, color: group.color };
    }
    return null;
  };

  const data = findPerson();
  
  if (!data) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-foreground/50">사람을 찾을 수 없어요</p>
      </div>
    );
  }

  const { person, color } = data;
  const currentGoal = selectedGoal || person.goal || 'casual';
  const goalInfo = relationshipGoalLabels[currentGoal];

  const getContactStatus = () => {
    const days = person.lastContact || 0;
    const targetDays = goalInfo.contactDays;
    
    if (days <= targetDays) {
      return { status: 'good', label: '목표 달성 중', percent: 100 };
    } else {
      const percent = Math.max(0, 100 - ((days - targetDays) / targetDays * 50));
      return { status: 'warning', label: '연락 필요', percent: Math.round(percent) };
    }
  };

  const contactStatus = getContactStatus();

  return (
    <div className="h-full flex flex-col overflow-hidden bg-background">
      <div 
        className="shrink-0 pt-3 pb-4 px-5"
        style={{
          background: `linear-gradient(180deg, ${color}20 0%, transparent 100%)`,
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <motion.button
            onClick={onBack}
            className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.8)' }}
            whileTap={{ scale: 0.9 }}
            data-testid="back-button"
          >
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </motion.button>
          <div className="flex items-center gap-2">
            <motion.button
              className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(255,255,255,0.8)' }}
              whileTap={{ scale: 0.9 }}
            >
              <Bell className="w-4 h-4 text-foreground/70" />
            </motion.button>
            <motion.button
              className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(255,255,255,0.8)' }}
              whileTap={{ scale: 0.9 }}
            >
              <MoreHorizontal className="w-4 h-4 text-foreground/70" />
            </motion.button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {person.image ? (
            <img 
              src={person.image} 
              alt={person.name}
              className="w-20 h-20 rounded-2xl object-cover"
              style={{ border: `3px solid ${color}` }}
            />
          ) : (
            <div 
              className="w-20 h-20 rounded-2xl flex items-center justify-center text-white font-bold text-2xl"
              style={{ background: `linear-gradient(135deg, ${color} 0%, ${color}bb 100%)` }}
            >
              {person.name.charAt(0)}
            </div>
          )}
          
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-foreground">{person.name}</h1>
              <span className="text-sm text-foreground/50">{person.role}</span>
            </div>
            <div className="flex items-center gap-3 mt-1">
              <div className="flex items-center gap-1">
                <Heart className="w-3.5 h-3.5" style={{ color }} />
                <span className="text-sm font-semibold" style={{ color }}>{person.satisfaction || 75}%</span>
              </div>
              <span 
                className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                style={{ background: `${color}15`, color }}
              >
                {goalInfo.label}
              </span>
            </div>
            <p className="text-[11px] text-foreground/50 mt-1">
              마지막 연락: {person.lastContact === 0 ? '오늘' : `${person.lastContact}일 전`}
            </p>
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          {[
            { icon: Phone, label: '전화', color: '#22C55E' },
            { icon: MessageCircle, label: '메시지', color: '#3B82F6' },
            { icon: Calendar, label: '일정', color: '#F59E0B' },
            { icon: Gift, label: '선물', color: '#EC4899' },
          ].map((action) => (
            <motion.button
              key={action.label}
              className="flex-1 py-2.5 rounded-xl flex flex-col items-center gap-1"
              style={{ background: 'rgba(255,255,255,0.85)' }}
              whileTap={{ scale: 0.95 }}
              data-testid={`action-${action.label}`}
            >
              <action.icon className="w-5 h-5" style={{ color: action.color }} />
              <span className="text-[10px] font-medium text-foreground/70">{action.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      <div className="px-5 py-3 shrink-0 border-b border-border/30">
        <div className="mb-3">
          <div className="flex items-center gap-2 p-2 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)' }}>
            <div 
              className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
              style={{ background: `linear-gradient(135deg, ${color} 0%, ${color}cc 100%)` }}
            >
              <Bot className="w-3.5 h-3.5 text-white" />
            </div>
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAskAI()}
              placeholder={`${person.name}에 대해 물어보세요...`}
              className="flex-1 bg-transparent text-sm text-foreground placeholder:text-foreground/40 focus:outline-none"
              data-testid="person-chat-input"
            />
            <motion.button
              onClick={handleAskAI}
              disabled={!chatInput.trim()}
              className="w-7 h-7 rounded-full flex items-center justify-center"
              style={{ 
                background: chatInput.trim() ? color : 'rgba(0,0,0,0.1)',
                opacity: chatInput.trim() ? 1 : 0.5,
              }}
              whileTap={{ scale: 0.9 }}
              data-testid="person-chat-send"
            >
              <Send className="w-3.5 h-3.5 text-white" />
            </motion.button>
          </div>

          <AnimatePresence>
            {(isTyping || chatResponse) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-2 p-3 rounded-xl"
                style={{ background: `${color}08`, border: `1px solid ${color}15` }}
              >
                {isTyping ? (
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1">
                      <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1, delay: 0 }} className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
                      <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
                      <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
                    </div>
                    <span className="text-[11px] text-foreground/50">AI가 답변을 준비하고 있어요...</span>
                  </div>
                ) : chatResponse && (
                  <div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <Sparkles className="w-3 h-3" style={{ color }} />
                      <span className="text-[10px] font-semibold" style={{ color }}>AI 코치</span>
                    </div>
                    <p className="text-xs text-foreground/80 leading-relaxed whitespace-pre-line">{chatResponse}</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex gap-1">
          {tabs.map(tab => (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex-1 py-2 rounded-lg text-xs font-semibold transition-colors"
              style={{
                background: activeTab === tab.id ? color : 'transparent',
                color: activeTab === tab.id ? '#fff' : 'rgba(0,0,0,0.5)',
              }}
              whileTap={{ scale: 0.98 }}
              data-testid={`tab-${tab.id}`}
            >
              {tab.label}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="p-4 rounded-2xl mb-4" style={{ background: `${color}08`, border: `1px solid ${color}15` }}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-foreground/60">관계 목표 현황</span>
                  <span 
                    className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                    style={{ 
                      background: contactStatus.status === 'good' ? 'rgba(34,197,94,0.1)' : 'rgba(245,158,11,0.1)',
                      color: contactStatus.status === 'good' ? '#22C55E' : '#F59E0B',
                    }}
                  >
                    {contactStatus.label}
                  </span>
                </div>
                <div className="flex items-end gap-2 mb-2">
                  <span className="text-3xl font-bold" style={{ color }}>{contactStatus.percent}%</span>
                  <span className="text-xs text-foreground/50 mb-1">달성률</span>
                </div>
                <div className="h-2 rounded-full bg-black/5 overflow-hidden">
                  <motion.div 
                    className="h-full rounded-full"
                    style={{ background: color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${contactStatus.percent}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                  />
                </div>
                <p className="text-[10px] text-foreground/50 mt-2">
                  목표: {goalInfo.description}
                </p>
              </div>

              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-foreground/60">원하는 관계 수준</span>
                  <Edit2 className="w-3 h-3 text-foreground/30" />
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {(Object.keys(relationshipGoalLabels) as RelationshipGoal[]).map((goalKey) => {
                    const goal = relationshipGoalLabels[goalKey];
                    const isSelected = currentGoal === goalKey;
                    return (
                      <motion.button
                        key={goalKey}
                        onClick={() => setSelectedGoal(goalKey)}
                        className="p-2.5 rounded-xl text-center transition-all"
                        style={{
                          background: isSelected ? color : 'rgba(0,0,0,0.03)',
                          border: isSelected ? 'none' : '1px solid rgba(0,0,0,0.05)',
                        }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <span 
                          className="text-[9px] font-semibold block"
                          style={{ color: isSelected ? '#fff' : 'rgba(0,0,0,0.5)' }}
                        >
                          {goal.label.split(' ')[0]}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="mb-4">
                <span className="text-xs font-semibold text-foreground/60 mb-2 block">중요 일정</span>
                <div className="space-y-2">
                  {[
                    { label: '생신', date: '3월 15일', dday: 43 },
                    { label: '어버이날', date: '5월 8일', dday: 97 },
                  ].map((event, idx) => (
                    <div 
                      key={idx}
                      className="p-3 rounded-xl flex items-center justify-between"
                      style={{ background: 'rgba(0,0,0,0.02)', border: '1px solid rgba(0,0,0,0.04)' }}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${color}15` }}>
                          <Calendar className="w-4 h-4" style={{ color }} />
                        </div>
                        <div>
                          <span className="text-sm font-semibold text-foreground">{event.label}</span>
                          <span className="text-[11px] text-foreground/50 ml-2">{event.date}</span>
                        </div>
                      </div>
                      <span className="text-xs font-medium" style={{ color }}>D-{event.dday}</span>
                    </div>
                  ))}
                </div>
              </div>

              <motion.button
                className="w-full py-3.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2"
                style={{
                  background: `linear-gradient(135deg, ${color} 0%, ${color}cc 100%)`,
                  boxShadow: `0 4px 16px ${color}40`,
                }}
                whileTap={{ scale: 0.98 }}
              >
                <Sparkles className="w-4 h-4" />
                AI 코칭 받기
              </motion.button>
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="space-y-3">
                {contactHistory.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="flex gap-3"
                  >
                    <div className="flex flex-col items-center">
                      <div 
                        className="w-8 h-8 rounded-full flex items-center justify-center"
                        style={{ background: `${color}15` }}
                      >
                        {item.type === 'call' && <Phone className="w-4 h-4" style={{ color }} />}
                        {item.type === 'message' && <MessageCircle className="w-4 h-4" style={{ color }} />}
                        {item.type === 'visit' && <Heart className="w-4 h-4" style={{ color }} />}
                        {item.type === 'gift' && <Gift className="w-4 h-4" style={{ color }} />}
                      </div>
                      {idx < contactHistory.length - 1 && (
                        <div className="w-0.5 flex-1 bg-border/50 mt-2" />
                      )}
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-foreground">{item.note}</span>
                        {item.duration && (
                          <span className="text-[10px] text-foreground/40">{item.duration}</span>
                        )}
                      </div>
                      <span className="text-[11px] text-foreground/50">{item.date}</span>
                    </div>
                  </motion.div>
                ))}
              </div>

              <motion.button
                className="w-full py-3 rounded-xl text-sm font-semibold mt-4 flex items-center justify-center gap-2"
                style={{ background: `${color}10`, color }}
                whileTap={{ scale: 0.98 }}
              >
                <Clock className="w-4 h-4" />
                연락 기록 추가
              </motion.button>
            </motion.div>
          )}

          {activeTab === 'insights' && (
            <motion.div
              key="insights"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {person.insight ? (
                <>
                  <div 
                    className="p-4 rounded-2xl mb-4"
                    style={{ background: `${color}10`, border: `1px solid ${color}20` }}
                  >
                    <div className="flex items-start gap-2.5 mb-2">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: color }}>
                        <Sparkles className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-foreground">{person.insight.title}</h3>
                        {person.insight.source && (
                          <span className="text-[10px] text-foreground/40">{person.insight.source}</span>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-foreground/70 leading-relaxed">
                      {person.insight.description}
                    </p>
                  </div>

                  {person.insight.activities && (
                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Target className="w-4 h-4" style={{ color }} />
                        <h4 className="font-semibold text-sm text-foreground">추천 활동</h4>
                      </div>
                      <div className="space-y-2">
                        {person.insight.activities.map((activity, idx) => (
                          <div 
                            key={idx}
                            className="flex items-center gap-2 p-3 rounded-xl bg-white/80"
                            style={{ border: '1px solid rgba(0,0,0,0.04)' }}
                          >
                            <div 
                              className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold text-white"
                              style={{ background: color }}
                            >
                              {idx + 1}
                            </div>
                            <span className="text-xs text-foreground/80">{activity}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {person.insight.tips && (
                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Lightbulb className="w-4 h-4 text-amber-500" />
                        <h4 className="font-semibold text-sm text-foreground">관계 팁</h4>
                      </div>
                      <div className="p-3 rounded-xl bg-amber-50/80" style={{ border: '1px solid rgba(251,191,36,0.2)' }}>
                        {person.insight.tips.map((tip, idx) => (
                          <div key={idx} className="flex items-start gap-2 mb-1.5 last:mb-0">
                            <span className="text-amber-500 text-xs">•</span>
                            <span className="text-xs text-amber-800">{tip}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="py-12 text-center">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3" style={{ background: `${color}15` }}>
                    <Sparkles className="w-6 h-6" style={{ color }} />
                  </div>
                  <p className="text-sm font-medium text-foreground/60">아직 분석 중이에요</p>
                  <p className="text-xs text-foreground/40 mt-1">곧 맞춤형 인사이트를 받아보실 수 있어요</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

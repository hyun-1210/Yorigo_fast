import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, Check, Heart, Briefcase, HeartHandshake, Users, GraduationCap, Globe, Archive, Sparkles } from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
  userName?: string;
}

const categories = [
  { id: 'family', name: '가족', icon: Heart, color: '#8B5CF6', desc: '부모, 형제, 배우자, 자녀' },
  { id: 'work', name: '직장', icon: Briefcase, color: '#3B82F6', desc: '동료, 상사, 클라이언트' },
  { id: 'lover', name: '연인', icon: HeartHandshake, color: '#EC4899', desc: '애인, 썸, 소개팅' },
  { id: 'friend', name: '친구', icon: Users, color: '#22C55E', desc: '학창시절, 취미, 동네' },
  { id: 'mentor', name: '멘토', icon: GraduationCap, color: '#F59E0B', desc: '선생님, 코치, 롤모델' },
  { id: 'social', name: '사회', icon: Globe, color: '#06B6D4', desc: '커뮤니티, 종교, 봉사' },
  { id: 'archive', name: '보관', icon: Archive, color: '#6B7280', desc: '연락 뜸한 관계' },
];

const goals = [
  { id: 'family_time', text: '가족과 더 많은 시간 보내기', category: 'family' },
  { id: 'networking', text: '직장 네트워크 넓히기', category: 'work' },
  { id: 'lover_care', text: '연인과 관계 개선하기', category: 'lover' },
  { id: 'friend_maintain', text: '오래된 친구들과 연락 유지', category: 'friend' },
  { id: 'mentor_connect', text: '멘토에게 정기적으로 연락', category: 'mentor' },
  { id: 'balance', text: '관계에 균형있게 시간 투자', category: 'all' },
];

export default function Onboarding({ onComplete, userName }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [nickname, setNickname] = useState(userName || '');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['family', 'work', 'friend']);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);

  const totalSteps = 3;

  const handleCategoryToggle = (id: string) => {
    setSelectedCategories(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const handleGoalToggle = (id: string) => {
    setSelectedGoals(prev => 
      prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]
    );
  };

  const handleNext = () => {
    if (step < totalSteps - 1) {
      setStep(step + 1);
    } else {
      localStorage.setItem('onboarding_complete', 'true');
      localStorage.setItem('user_nickname', nickname);
      localStorage.setItem('selected_categories', JSON.stringify(selectedCategories));
      localStorage.setItem('selected_goals', JSON.stringify(selectedGoals));
      onComplete();
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const canProceed = () => {
    if (step === 0) return nickname.trim().length >= 2;
    if (step === 1) return selectedCategories.length >= 3;
    if (step === 2) return selectedGoals.length >= 1;
    return true;
  };

  return (
    <div 
      className="h-full flex flex-col overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, rgba(139,92,246,0.06) 0%, rgba(255,255,255,0) 100%)',
      }}
    >
      <div className="px-6 pt-6 pb-4 shrink-0">
        <div className="flex items-center justify-between mb-4">
          <motion.button
            onClick={handleBack}
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ 
              background: step > 0 ? 'rgba(0,0,0,0.05)' : 'transparent',
              opacity: step > 0 ? 1 : 0,
              pointerEvents: step > 0 ? 'auto' : 'none',
            }}
            whileTap={{ scale: 0.9 }}
          >
            <ArrowLeft className="w-5 h-5 text-foreground/50" />
          </motion.button>
          <div className="flex gap-1.5">
            {Array.from({ length: totalSteps }).map((_, idx) => (
              <div 
                key={idx}
                className="h-1 rounded-full transition-all duration-300"
                style={{
                  width: idx === step ? '24px' : '8px',
                  background: idx <= step 
                    ? 'linear-gradient(90deg, #8B5CF6, #EC4899)' 
                    : 'rgba(0,0,0,0.1)',
                }}
              />
            ))}
          </div>
          <div className="w-9" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="py-4"
            >
              <div className="text-center mb-8">
                <div 
                  className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
                    boxShadow: '0 6px 20px rgba(139,92,246,0.3)',
                  }}
                >
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-xl font-bold text-foreground mb-2">환영해요!</h2>
                <p className="text-sm text-foreground/60">어떻게 불러드릴까요?</p>
              </div>

              <div 
                className="p-4 rounded-2xl"
                style={{
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
                  border: '1px solid rgba(255,255,255,0.6)',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
                }}
              >
                <label className="text-[11px] font-semibold text-foreground/50 mb-2 block">닉네임</label>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="예: 민수, 지현맘, 팀장님..."
                  className="w-full bg-transparent text-lg font-semibold text-foreground placeholder:text-foreground/30 focus:outline-none"
                  data-testid="input-nickname"
                />
              </div>
              <p className="text-[10px] text-foreground/40 text-center mt-3">
                2글자 이상 입력해주세요
              </p>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="py-4"
            >
              <div className="text-center mb-6">
                <h2 className="text-xl font-bold text-foreground mb-2">관리할 관계를 선택하세요</h2>
                <p className="text-sm text-foreground/60">최소 3개 이상 선택해주세요</p>
              </div>

              <div className="space-y-2">
                {categories.map((cat, idx) => {
                  const isSelected = selectedCategories.includes(cat.id);
                  return (
                    <motion.button
                      key={cat.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      onClick={() => handleCategoryToggle(cat.id)}
                      className="w-full p-3 rounded-xl flex items-center gap-3 transition-all"
                      style={{
                        background: isSelected 
                          ? `linear-gradient(135deg, ${cat.color}15 0%, ${cat.color}08 100%)`
                          : 'rgba(255,255,255,0.7)',
                        border: isSelected 
                          ? `2px solid ${cat.color}40`
                          : '2px solid transparent',
                      }}
                      data-testid={`category-${cat.id}`}
                    >
                      <div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{ background: `${cat.color}15` }}
                      >
                        <cat.icon className="w-5 h-5" style={{ color: cat.color }} />
                      </div>
                      <div className="flex-1 text-left">
                        <p className="text-[13px] font-semibold text-foreground">{cat.name}</p>
                        <p className="text-[10px] text-foreground/50">{cat.desc}</p>
                      </div>
                      <div 
                        className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                        style={{
                          background: isSelected ? cat.color : 'rgba(0,0,0,0.08)',
                        }}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
              <p className={`text-[11px] text-center mt-3 ${selectedCategories.length >= 3 ? 'text-green-600' : 'text-foreground/50'}`}>
                선택됨: {selectedCategories.length}개 {selectedCategories.length < 3 && `(${3 - selectedCategories.length}개 더 선택해주세요)`}
              </p>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="py-4"
            >
              <div className="text-center mb-6">
                <h2 className="text-xl font-bold text-foreground mb-2">관계 목표를 설정하세요</h2>
                <p className="text-sm text-foreground/60">AI 코치가 맞춤 조언을 드려요</p>
              </div>

              <div className="space-y-2">
                {goals.map((goal, idx) => {
                  const isSelected = selectedGoals.includes(goal.id);
                  const cat = categories.find(c => c.id === goal.category);
                  const color = cat?.color || '#8B5CF6';
                  return (
                    <motion.button
                      key={goal.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      onClick={() => handleGoalToggle(goal.id)}
                      className="w-full p-3 rounded-xl flex items-center gap-3 transition-all"
                      style={{
                        background: isSelected 
                          ? `linear-gradient(135deg, ${color}15 0%, ${color}08 100%)`
                          : 'rgba(255,255,255,0.7)',
                        border: isSelected 
                          ? `2px solid ${color}40`
                          : '2px solid transparent',
                      }}
                      data-testid={`goal-${goal.id}`}
                    >
                      <div className="flex-1 text-left">
                        <p className="text-[13px] font-semibold text-foreground">{goal.text}</p>
                      </div>
                      <div 
                        className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                        style={{
                          background: isSelected ? color : 'rgba(0,0,0,0.08)',
                        }}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <motion.div 
        className="px-6 pb-6 pt-4 shrink-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <motion.button
          onClick={handleNext}
          disabled={!canProceed()}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-[15px] font-bold text-white disabled:opacity-40"
          style={{
            background: canProceed() 
              ? 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 50%, #6366F1 100%)'
              : 'rgba(0,0,0,0.1)',
            boxShadow: canProceed() ? '0 8px 24px rgba(139,92,246,0.35)' : 'none',
          }}
          whileTap={{ scale: canProceed() ? 0.98 : 1 }}
          data-testid="button-next"
        >
          {step === totalSteps - 1 ? '시작하기' : '다음'}
          <ArrowRight className="w-5 h-5" />
        </motion.button>
      </motion.div>
    </div>
  );
}

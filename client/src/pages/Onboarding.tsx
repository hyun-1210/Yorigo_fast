import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, Check, Heart, Briefcase, HeartHandshake, Users, GraduationCap, Globe, Archive, Sparkles, Target, TrendingUp, Hand, MessageCircle, Calendar, Star, type LucideIcon } from 'lucide-react';
import { useCompleteOnboarding } from '@/hooks/useProfile';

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

const goalOptions: { id: string; label: string; desc: string; icon: LucideIcon }[] = [
  { id: 'minimal', label: '가끔 안부', desc: '명절/생일에 인사하면 OK', icon: Hand },
  { id: 'casual', label: '편하게 연락', desc: '한 달에 한 번 연락', icon: MessageCircle },
  { id: 'regular', label: '정기적 만남', desc: '2주에 한 번 만남/통화', icon: Calendar },
  { id: 'close', label: '친밀한 관계', desc: '일주일에 한 번 이상', icon: HeartHandshake },
  { id: 'priority', label: '최우선 관계', desc: '매일 소통하는 사이', icon: Star },
];

const satisfactionLevels = [
  { value: 20, label: '매우 불만족', color: '#EF4444' },
  { value: 40, label: '불만족', color: '#F97316' },
  { value: 60, label: '보통', color: '#EAB308' },
  { value: 80, label: '만족', color: '#22C55E' },
  { value: 100, label: '매우 만족', color: '#10B981' },
];

interface CategorySettings {
  goal: string;
  satisfaction: number;
  importance: number;
}

export default function Onboarding({ onComplete, userName }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [nickname, setNickname] = useState(userName || '');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['family', 'work', 'friend']);
  const [categorySettings, setCategorySettings] = useState<Record<string, CategorySettings>>({});
  const [currentCategoryIndex, setCurrentCategoryIndex] = useState(0);
  const completeOnboardingMutation = useCompleteOnboarding();

  // Calculate total steps: nickname + category selection + (each category settings) + summary
  const totalSteps = useMemo(() => {
    return 2 + selectedCategories.length + 1;
  }, [selectedCategories.length]);

  const handleCategoryToggle = (id: string) => {
    setSelectedCategories(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const getCurrentCategoryForStep = () => {
    if (step < 2 || step >= 2 + selectedCategories.length) return null;
    return categories.find(c => c.id === selectedCategories[step - 2]);
  };

  const updateCategorySetting = (categoryId: string, field: keyof CategorySettings, value: string | number) => {
    setCategorySettings(prev => ({
      ...prev,
      [categoryId]: {
        ...prev[categoryId],
        [field]: value,
      }
    }));
  };

  const handleNext = async () => {
    if (step < totalSteps - 1) {
      setStep(step + 1);
    } else {
      // Save all data to database
      const onboardingData = {
        nickname,
        selectedCategories,
        categorySettings,
        completedAt: new Date().toISOString(),
      };
      
      try {
        await completeOnboardingMutation.mutateAsync(onboardingData);
        onComplete();
      } catch (error) {
        console.error('Failed to save onboarding data:', error);
      }
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const canProceed = () => {
    if (step === 0) return nickname.trim().length >= 2;
    if (step === 1) return selectedCategories.length >= 3;
    
    // Category setting steps
    if (step >= 2 && step < 2 + selectedCategories.length) {
      const catId = selectedCategories[step - 2];
      const settings = categorySettings[catId];
      return settings?.goal && settings?.satisfaction > 0;
    }
    
    return true;
  };

  const currentCategory = getCurrentCategoryForStep();

  // Get step label for progress
  const getStepLabel = () => {
    if (step === 0) return '닉네임';
    if (step === 1) return '카테고리';
    if (step >= 2 && step < 2 + selectedCategories.length) {
      const cat = categories.find(c => c.id === selectedCategories[step - 2]);
      return cat?.name || '';
    }
    return '완료';
  };

  return (
    <div 
      className="h-full flex flex-col overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, rgba(139,92,246,0.06) 0%, rgba(255,255,255,0) 100%)',
      }}
    >
      <div className="px-6 pt-6 pb-4 shrink-0">
        <div className="flex items-center justify-between mb-2">
          <motion.button
            onClick={handleBack}
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ 
              background: step > 0 ? 'rgba(0,0,0,0.05)' : 'transparent',
              opacity: step > 0 ? 1 : 0,
              pointerEvents: step > 0 ? 'auto' : 'none',
            }}
            whileTap={{ scale: 0.9 }}
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5 text-foreground/50" />
          </motion.button>
          <div className="text-center">
            <span className="text-[10px] text-foreground/40">{step + 1} / {totalSteps}</span>
            <p className="text-[11px] font-medium text-foreground/60">{getStepLabel()}</p>
          </div>
          <div className="w-9" />
        </div>
        
        <div className="h-1 bg-black/5 rounded-full overflow-hidden">
          <motion.div 
            className="h-full rounded-full"
            style={{ background: 'linear-gradient(90deg, #8B5CF6, #EC4899)' }}
            initial={{ width: 0 }}
            animate={{ width: `${((step + 1) / totalSteps) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6">
        <AnimatePresence mode="wait">
          {/* Step 0: Nickname */}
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

          {/* Step 1: Category Selection */}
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

          {/* Category Setting Steps */}
          {currentCategory && (
            <motion.div
              key={`category-${currentCategory.id}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="py-4"
            >
              <div className="text-center mb-6">
                <div 
                  className="w-14 h-14 mx-auto mb-3 rounded-2xl flex items-center justify-center"
                  style={{
                    background: `linear-gradient(135deg, ${currentCategory.color}20 0%, ${currentCategory.color}10 100%)`,
                    border: `2px solid ${currentCategory.color}30`,
                  }}
                >
                  <currentCategory.icon className="w-7 h-7" style={{ color: currentCategory.color }} />
                </div>
                <h2 className="text-xl font-bold text-foreground mb-1">{currentCategory.name}</h2>
                <p className="text-sm text-foreground/60">{currentCategory.desc}</p>
              </div>

              {/* Goal Selection */}
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <Target className="w-4 h-4 text-foreground/50" />
                  <span className="text-[12px] font-semibold text-foreground/70">원하는 관계 목표</span>
                </div>
                <div className="space-y-2">
                  {goalOptions.map((goal) => {
                    const isSelected = categorySettings[currentCategory.id]?.goal === goal.id;
                    return (
                      <motion.button
                        key={goal.id}
                        onClick={() => updateCategorySetting(currentCategory.id, 'goal', goal.id)}
                        className="w-full p-3 rounded-xl flex items-center gap-3 transition-all"
                        style={{
                          background: isSelected 
                            ? `linear-gradient(135deg, ${currentCategory.color}15 0%, ${currentCategory.color}08 100%)`
                            : 'rgba(255,255,255,0.7)',
                          border: isSelected 
                            ? `2px solid ${currentCategory.color}40`
                            : '2px solid transparent',
                        }}
                        whileTap={{ scale: 0.98 }}
                        data-testid={`goal-${goal.id}`}
                      >
                        <goal.icon className="w-5 h-5" style={{ color: currentCategory.color }} />
                        <div className="flex-1 text-left">
                          <p className="text-[13px] font-semibold text-foreground">{goal.label}</p>
                          <p className="text-[10px] text-foreground/50">{goal.desc}</p>
                        </div>
                        <div 
                          className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                          style={{
                            background: isSelected ? currentCategory.color : 'rgba(0,0,0,0.08)',
                          }}
                        >
                          {isSelected && <Check className="w-3 h-3 text-white" />}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Satisfaction Level */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="w-4 h-4 text-foreground/50" />
                  <span className="text-[12px] font-semibold text-foreground/70">현재 만족도</span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {satisfactionLevels.map((level) => {
                    const isSelected = categorySettings[currentCategory.id]?.satisfaction === level.value;
                    return (
                      <motion.button
                        key={level.value}
                        onClick={() => updateCategorySetting(currentCategory.id, 'satisfaction', level.value)}
                        className="flex flex-col items-center p-2 rounded-xl transition-all"
                        style={{
                          background: isSelected 
                            ? `linear-gradient(135deg, ${level.color}20 0%, ${level.color}10 100%)`
                            : 'rgba(255,255,255,0.7)',
                          border: isSelected 
                            ? `2px solid ${level.color}60`
                            : '2px solid transparent',
                        }}
                        whileTap={{ scale: 0.95 }}
                        data-testid={`satisfaction-${level.value}`}
                      >
                        <span 
                          className="text-lg font-bold mb-1"
                          style={{ color: level.color }}
                        >
                          {level.value}
                        </span>
                        <span className="text-[8px] text-foreground/50 text-center leading-tight">
                          {level.label}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* Summary Step */}
          {step === 2 + selectedCategories.length && (
            <motion.div
              key="summary"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="py-4"
            >
              <div className="text-center mb-6">
                <div 
                  className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg, #22C55E 0%, #10B981 100%)',
                    boxShadow: '0 6px 20px rgba(34,197,94,0.3)',
                  }}
                >
                  <Check className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-xl font-bold text-foreground mb-2">설정 완료!</h2>
                <p className="text-sm text-foreground/60">{nickname}님의 관계 목표에요</p>
              </div>

              <div className="space-y-2">
                {selectedCategories.map((catId) => {
                  const cat = categories.find(c => c.id === catId);
                  const settings = categorySettings[catId];
                  const goal = goalOptions.find(g => g.id === settings?.goal);
                  const satisfaction = satisfactionLevels.find(s => s.value === settings?.satisfaction);
                  
                  if (!cat) return null;
                  
                  return (
                    <div 
                      key={catId}
                      className="p-3 rounded-xl flex items-center gap-3"
                      style={{
                        background: 'rgba(255,255,255,0.8)',
                        border: '1px solid rgba(0,0,0,0.05)',
                      }}
                    >
                      <div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{ background: `${cat.color}15` }}
                      >
                        <cat.icon className="w-5 h-5" style={{ color: cat.color }} />
                      </div>
                      <div className="flex-1">
                        <p className="text-[13px] font-semibold text-foreground">{cat.name}</p>
                        <p className="text-[10px] text-foreground/50">
                          {goal?.label || '미설정'} · 만족도 {settings?.satisfaction || 0}%
                        </p>
                      </div>
                      <div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ background: satisfaction?.color || '#6B7280' }}
                      >
                        <span className="text-[11px] font-bold text-white">{settings?.satisfaction || 0}</span>
                      </div>
                    </div>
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

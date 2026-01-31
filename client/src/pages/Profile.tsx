import { motion } from 'framer-motion';
import { relationshipGroups } from '@/lib/data';
import { useProfile } from '@/hooks/useProfile';
import { 
  User, 
  Settings, 
  Bell, 
  Target, 
  TrendingUp, 
  Award,
  ChevronRight,
  Moon,
  HelpCircle,
  LogOut,
  Sparkles,
  Users,
  Heart,
  AlertCircle,
  CheckCircle2,
  Clock,
  Lightbulb
} from 'lucide-react';

interface CategorySettings {
  goal: string;
  satisfaction: number;
  importance?: number;
}

const categoryLabels: Record<string, { name: string; color: string }> = {
  'family': { name: '가족', color: 'hsl(255, 85%, 65%)' },
  'work': { name: '직장', color: 'hsl(200, 85%, 50%)' },
  'friends': { name: '친구', color: 'hsl(160, 70%, 45%)' },
  'friend': { name: '친구', color: 'hsl(160, 70%, 45%)' },
  'lover': { name: '연인', color: 'hsl(340, 85%, 60%)' },
  'social': { name: '사회', color: 'hsl(180, 60%, 45%)' },
  'selfcare': { name: '나', color: 'hsl(180, 60%, 45%)' },
  'mentor': { name: '멘토', color: 'hsl(45, 90%, 55%)' },
  'mentee': { name: '멘티', color: 'hsl(45, 90%, 55%)' },
  'neighbor': { name: '이웃', color: 'hsl(45, 90%, 55%)' },
  'community': { name: '커뮤니티', color: 'hsl(180, 60%, 45%)' },
  'health': { name: '건강', color: 'hsl(340, 85%, 60%)' },
  'hobby': { name: '취미', color: 'hsl(160, 70%, 45%)' },
};

export default function Profile() {
  const { data: profile } = useProfile();
  
  // Get data from profile.onboardingData stored in DB
  const onboardingData = profile?.onboardingData as { 
    nickname?: string; 
    selectedCategories?: string[]; 
    categorySettings?: Record<string, CategorySettings>;
    completedAt?: string;
  } | null;
  
  const nickname = onboardingData?.nickname || profile?.nickname || '사용자';
  const selectedCategories = onboardingData?.selectedCategories ?? [];
  const categorySettings = onboardingData?.categorySettings ?? {};
  
  // Calculate days since onboarding
  const daysSinceStart = (() => {
    const completedAt = onboardingData?.completedAt;
    if (completedAt) {
      const start = new Date(completedAt);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - start.getTime());
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
    return 1;
  })();

  const handleLogout = () => {
    window.location.href = '/api/logout';
  };

  // Check if user has onboarding data
  const hasUserData = selectedCategories.length > 0 && Object.keys(categorySettings).length > 0;

  // Calculate stats from user's actual data (categories count as "connections")
  const totalConnections = hasUserData 
    ? selectedCategories.length
    : relationshipGroups.length;

  const avgSatisfaction = hasUserData
    ? Math.round(
        selectedCategories.reduce((sum, cat) => {
          return sum + (categorySettings[cat]?.satisfaction || 0);
        }, 0) / selectedCategories.length
      )
    : Math.round(relationshipGroups.reduce((sum, g) => sum + g.satisfaction, 0) / relationshipGroups.length);

  const groupCount = hasUserData 
    ? selectedCategories.length 
    : relationshipGroups.length;

  // Calculate category distribution for user's selected categories
  const userCategoryDistribution = hasUserData
    ? selectedCategories.map(catId => {
        const settings = categorySettings[catId];
        const label = categoryLabels[catId] || { name: catId, color: '#8B5CF6' };
        return {
          id: catId,
          name: label.name,
          color: label.color,
          satisfaction: settings?.satisfaction || 0,
          hasSetting: !!settings,
        };
      })
    : relationshipGroups.slice(0, 4).map(g => ({
        id: g.id,
        name: g.name,
        color: g.color,
        satisfaction: g.satisfaction,
        hasSetting: true,
      }));

  // Calculate weekly highlights from real data
  const getWeeklyHighlight = () => {
    if (!hasUserData) {
      return { label: '데모 데이터', value: '-', color: '#9CA3AF' };
    }
    
    // Find highest satisfaction category
    let highest = { cat: '', satisfaction: 0 };
    selectedCategories.forEach(cat => {
      const sat = categorySettings[cat]?.satisfaction || 0;
      if (sat > highest.satisfaction) {
        highest = { cat, satisfaction: sat };
      }
    });
    
    const label = categoryLabels[highest.cat]?.name || highest.cat;
    return { 
      label: `${label} 만족도`, 
      value: `${highest.satisfaction}%`, 
      color: '#22C55E' 
    };
  };

  const weeklyHighlight = getWeeklyHighlight();

  // Calculate goal achievement rate based on stored goals
  const goalAchievementRate = hasUserData
    ? Math.round(
        selectedCategories.reduce((sum, cat) => {
          const settings = categorySettings[cat];
          if (!settings) return sum;
          const goal = settings.goal;
          const sat = settings.satisfaction;
          // Compare satisfaction against goal expectation
          const goalTarget = goal === 'improve' ? 80 : goal === 'maintain' ? 60 : 50;
          const achievement = Math.min(100, Math.round((sat / goalTarget) * 100));
          return sum + achievement;
        }, 0) / selectedCategories.length
      )
    : 72;

  return (
    <div className="min-h-full pb-4 bg-gradient-to-b from-purple-50/50 to-background">
      <div className="px-5 pt-6 pb-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4"
        >
          <div 
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-bold text-xl"
            style={{ 
              background: 'linear-gradient(135deg, #8B5CF6 0%, #A855F7 50%, #EC4899 100%)',
              boxShadow: '0 4px 16px rgba(139,92,246,0.3)',
            }}
          >
            {nickname.slice(0, 2)}
          </div>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-foreground" data-testid="text-nickname">{nickname}님</h1>
            <p className="text-[11px] text-foreground/50">관계 관리를 시작한 지 {daysSinceStart}일째</p>
            <div className="flex items-center gap-1 mt-1.5">
              <div 
                className="flex items-center gap-1 px-2 py-0.5 rounded-full"
                style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.15) 0%, rgba(236,72,153,0.1) 100%)' }}
              >
                <Award className="w-3 h-3 text-purple-500" />
                <span className="text-[10px] font-medium text-purple-600">
                  {daysSinceStart >= 30 ? '관계 전문가' : daysSinceStart >= 7 ? '관계 탐험가' : '관계 새싹'}
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="px-4 flex gap-2 mb-4">
        {[
          { value: totalConnections, label: '연결', icon: Users, color: '#8B5CF6' },
          { value: `${avgSatisfaction}%`, label: '만족도', icon: Heart, color: '#22C55E' },
          { value: groupCount, label: '그룹', icon: Target, color: '#F59E0B' },
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 + idx * 0.05 }}
            className="flex-1 p-3 rounded-2xl backdrop-blur-xl"
            style={{ 
              background: 'rgba(255,255,255,0.8)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
              border: '1px solid rgba(0,0,0,0.04)',
            }}
            data-testid={`stat-${stat.label}`}
          >
            <div className="flex items-center gap-1.5 mb-1">
              <stat.icon className="w-3 h-3" style={{ color: stat.color }} />
              <span className="text-[9px] text-foreground/40">{stat.label}</span>
            </div>
            <p className="text-lg font-bold" style={{ color: stat.color }}>{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="px-4 mb-3">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="p-3 rounded-2xl"
          style={{ 
            background: 'rgba(255,255,255,0.8)',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            border: '1px solid rgba(0,0,0,0.04)',
          }}
        >
          <div className="flex items-center gap-2 mb-2.5">
            <div 
              className="w-6 h-6 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)' }}
            >
              <TrendingUp className="w-3 h-3 text-white" />
            </div>
            <span className="text-[12px] font-bold text-foreground">이번 주 하이라이트</span>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2.5 rounded-xl" style={{ background: 'rgba(34,197,94,0.06)' }}>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-3.5 h-3.5 text-green-500" />
                <span className="text-[11px] text-foreground/70">{weeklyHighlight.label}</span>
              </div>
              <span className="text-[11px] font-bold text-green-500">{weeklyHighlight.value}</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl" style={{ background: 'rgba(59,130,246,0.06)' }}>
              <div className="flex items-center gap-2">
                <Target className="w-3.5 h-3.5 text-blue-500" />
                <span className="text-[11px] text-foreground/70">목표 달성률</span>
              </div>
              <span className="text-[11px] font-bold text-blue-500">{goalAchievementRate}%</span>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="px-4 mb-3">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="p-3 rounded-2xl"
          style={{ 
            background: 'rgba(255,255,255,0.8)',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            border: '1px solid rgba(0,0,0,0.04)',
          }}
        >
          <div className="flex items-center gap-2 mb-3">
            <div 
              className="w-6 h-6 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%)' }}
            >
              <Heart className="w-3 h-3 text-white" />
            </div>
            <span className="text-[12px] font-bold text-foreground">관계 건강 인사이트</span>
          </div>
          
          {/* Radar Chart */}
          {userCategoryDistribution.length > 0 && (
            <div className="flex justify-center mb-4">
              <svg width="200" height="200" viewBox="-100 -100 200 200">
                {/* Background circles */}
                {[20, 40, 60, 80, 100].map((r) => (
                  <circle
                    key={r}
                    cx="0"
                    cy="0"
                    r={r * 0.7}
                    fill="none"
                    stroke="rgba(0,0,0,0.06)"
                    strokeWidth="1"
                  />
                ))}
                
                {/* Axis lines */}
                {userCategoryDistribution.map((_, i) => {
                  const angle = (i * 2 * Math.PI) / userCategoryDistribution.length - Math.PI / 2;
                  const x = Math.cos(angle) * 70;
                  const y = Math.sin(angle) * 70;
                  return (
                    <line
                      key={i}
                      x1="0"
                      y1="0"
                      x2={x}
                      y2={y}
                      stroke="rgba(0,0,0,0.08)"
                      strokeWidth="1"
                    />
                  );
                })}
                
                {/* Data polygon */}
                <motion.polygon
                  points={userCategoryDistribution.map((cat, i) => {
                    const angle = (i * 2 * Math.PI) / userCategoryDistribution.length - Math.PI / 2;
                    const r = (cat.satisfaction / 100) * 70;
                    return `${Math.cos(angle) * r},${Math.sin(angle) * r}`;
                  }).join(' ')}
                  fill="url(#radarGradient)"
                  stroke="#8B5CF6"
                  strokeWidth="2"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                />
                
                {/* Gradient definition */}
                <defs>
                  <linearGradient id="radarGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#A855F7" stopOpacity="0.15" />
                  </linearGradient>
                </defs>
                
                {/* Data points */}
                {userCategoryDistribution.map((cat, i) => {
                  const angle = (i * 2 * Math.PI) / userCategoryDistribution.length - Math.PI / 2;
                  const r = (cat.satisfaction / 100) * 70;
                  const x = Math.cos(angle) * r;
                  const y = Math.sin(angle) * r;
                  return (
                    <motion.circle
                      key={cat.id}
                      cx={x}
                      cy={y}
                      r="4"
                      fill={cat.color}
                      stroke="white"
                      strokeWidth="2"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.3, delay: 0.5 + i * 0.05 }}
                    />
                  );
                })}
                
                {/* Labels */}
                {userCategoryDistribution.map((cat, i) => {
                  const angle = (i * 2 * Math.PI) / userCategoryDistribution.length - Math.PI / 2;
                  const labelR = 85;
                  const x = Math.cos(angle) * labelR;
                  const y = Math.sin(angle) * labelR;
                  return (
                    <text
                      key={`label-${cat.id}`}
                      x={x}
                      y={y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="fill-foreground/70"
                      style={{ fontSize: '9px', fontWeight: 600 }}
                    >
                      {cat.name}
                    </text>
                  );
                })}
              </svg>
            </div>
          )}
          
          <div className="space-y-2.5">
            {userCategoryDistribution.map((cat) => {
              const needsAttention = cat.satisfaction < 50;
              const isGood = cat.satisfaction >= 70;
              const StatusIcon = needsAttention ? AlertCircle : isGood ? CheckCircle2 : Clock;
              const statusColor = needsAttention ? '#EF4444' : isGood ? '#22C55E' : '#F59E0B';
              const statusLabel = needsAttention ? '관심 필요' : isGood ? '좋아요' : '보통';
              
              return (
                <motion.div 
                  key={cat.id} 
                  className="p-2.5 rounded-xl"
                  style={{ 
                    background: needsAttention 
                      ? 'linear-gradient(135deg, rgba(239,68,68,0.08) 0%, rgba(239,68,68,0.03) 100%)'
                      : 'rgba(0,0,0,0.02)',
                    border: needsAttention ? '1px solid rgba(239,68,68,0.15)' : '1px solid transparent',
                  }}
                  whileHover={{ scale: 1.01 }}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ background: cat.color }}
                      />
                      <span className="text-[11px] font-semibold text-foreground/80">{cat.name}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <StatusIcon className="w-3 h-3" style={{ color: statusColor }} />
                      <span className="text-[9px] font-medium" style={{ color: statusColor }}>{statusLabel}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-black/[0.04] rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full rounded-full"
                        style={{ 
                          background: needsAttention 
                            ? 'linear-gradient(90deg, #EF4444 0%, #F87171 100%)'
                            : isGood 
                              ? 'linear-gradient(90deg, #22C55E 0%, #4ADE80 100%)'
                              : `linear-gradient(90deg, ${cat.color} 0%, ${cat.color}cc 100%)`,
                        }}
                        initial={{ width: 0 }}
                        animate={{ width: `${cat.satisfaction}%` }}
                        transition={{ duration: 0.8, delay: 0.4 }}
                      />
                    </div>
                    <span className="text-[10px] font-bold w-8 text-right" style={{ color: statusColor }}>{cat.satisfaction}%</span>
                  </div>
                  
                  {needsAttention && (
                    <div className="flex items-center gap-1.5 mt-2 pt-2" style={{ borderTop: '1px dashed rgba(239,68,68,0.2)' }}>
                      <Lightbulb className="w-3 h-3 text-amber-500" />
                      <span className="text-[9px] text-foreground/60">이 그룹에 더 자주 연락해보세요</span>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
          
          {/* Overall Summary */}
          <div 
            className="mt-3 p-2.5 rounded-xl flex items-center gap-2"
            style={{ 
              background: 'linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(168,85,247,0.05) 100%)',
              border: '1px solid rgba(139,92,246,0.1)',
            }}
          >
            <Sparkles className="w-4 h-4 text-purple-500" />
            <span className="text-[10px] text-foreground/70">
              평균 만족도 <span className="font-bold text-purple-600">
                {Math.round(userCategoryDistribution.reduce((acc, c) => acc + c.satisfaction, 0) / userCategoryDistribution.length || 0)}%
              </span> · {userCategoryDistribution.filter(c => c.satisfaction < 50).length}개 그룹 관심 필요
            </span>
          </div>
        </motion.div>
      </div>

      <div className="px-4 mb-3">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="rounded-2xl overflow-hidden"
          style={{ 
            background: 'rgba(255,255,255,0.8)',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            border: '1px solid rgba(0,0,0,0.04)',
          }}
        >
          {[
            { icon: User, label: '프로필 수정', testId: 'button-edit-profile' },
            { icon: Bell, label: '알림 설정', testId: 'button-notifications' },
            { icon: Settings, label: '설정', testId: 'button-settings' },
            { icon: Moon, label: '다크 모드', testId: 'button-dark-mode' },
            { icon: HelpCircle, label: '도움말', testId: 'button-help' },
          ].map((item, idx) => (
            <motion.button 
              key={item.label}
              className="w-full flex items-center justify-between px-3 py-2.5 transition-colors hover-elevate"
              style={{ borderTop: idx > 0 ? '1px solid rgba(0,0,0,0.04)' : 'none' }}
              whileTap={{ x: 2 }}
              data-testid={item.testId}
            >
              <div className="flex items-center gap-2.5">
                <item.icon className="w-4 h-4 text-foreground/40" />
                <span className="text-[12px] text-foreground/70">{item.label}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-foreground/25" />
            </motion.button>
          ))}
          <motion.button 
            onClick={handleLogout}
            className="w-full flex items-center justify-between px-3 py-2.5 transition-colors hover:bg-red-50"
            style={{ borderTop: '1px solid rgba(0,0,0,0.04)' }}
            whileTap={{ x: 2 }}
            data-testid="button-logout"
          >
            <div className="flex items-center gap-2.5">
              <LogOut className="w-4 h-4 text-red-400" />
              <span className="text-[12px] text-red-400">로그아웃</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-red-300" />
          </motion.button>
        </motion.div>
      </div>

      <div className="px-4 py-4 text-center">
        <p className="text-[10px] text-foreground/30">ONGI v1.0.0</p>
      </div>
    </div>
  );
}

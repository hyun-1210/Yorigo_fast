import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { relationshipGroups } from '@/lib/data';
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
  Heart
} from 'lucide-react';

export default function Profile() {
  const [nickname, setNickname] = useState('사용자');
  
  useEffect(() => {
    const storedNickname = localStorage.getItem('user_nickname');
    if (storedNickname) {
      setNickname(storedNickname);
    }
  }, []);

  const handleLogout = () => {
    // Clear all onboarding data
    localStorage.removeItem('onboarding_complete');
    localStorage.removeItem('user_nickname');
    localStorage.removeItem('selected_categories');
    localStorage.removeItem('category_settings');
    localStorage.removeItem('selected_goals');
    
    // Redirect to logout endpoint
    window.location.href = '/api/logout';
  };

  const totalConnections = relationshipGroups.reduce((sum, g) => sum + g.members.length, 0);
  const avgSatisfaction = Math.round(
    relationshipGroups.reduce((sum, g) => sum + g.satisfaction, 0) / relationshipGroups.length
  );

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
            <p className="text-[11px] text-foreground/50">관계 관리를 시작한 지 30일째</p>
            <div className="flex items-center gap-1 mt-1.5">
              <div 
                className="flex items-center gap-1 px-2 py-0.5 rounded-full"
                style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.15) 0%, rgba(236,72,153,0.1) 100%)' }}
              >
                <Award className="w-3 h-3 text-purple-500" />
                <span className="text-[10px] font-medium text-purple-600">관계 탐험가</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="px-4 flex gap-2 mb-4">
        {[
          { value: totalConnections, label: '연결', icon: Users, color: '#8B5CF6' },
          { value: `${avgSatisfaction}%`, label: '만족도', icon: Heart, color: '#22C55E' },
          { value: relationshipGroups.length, label: '그룹', icon: Target, color: '#F59E0B' },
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
                <span className="text-[11px] text-foreground/70">가족 만족도 상승</span>
              </div>
              <span className="text-[11px] font-bold text-green-500">+5%</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl" style={{ background: 'rgba(59,130,246,0.06)' }}>
              <div className="flex items-center gap-2">
                <Target className="w-3.5 h-3.5 text-blue-500" />
                <span className="text-[11px] text-foreground/70">목표 달성률</span>
              </div>
              <span className="text-[11px] font-bold text-blue-500">72%</span>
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
          <div className="flex items-center gap-2 mb-2.5">
            <div 
              className="w-6 h-6 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #F59E0B 0%, #F97316 100%)' }}
            >
              <Sparkles className="w-3 h-3 text-white" />
            </div>
            <span className="text-[12px] font-bold text-foreground">관계 분포</span>
          </div>
          <div className="space-y-2">
            {relationshipGroups.slice(0, 4).map((group) => (
              <div key={group.id} className="flex items-center gap-2">
                <div 
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ background: group.color }}
                />
                <span className="text-[11px] text-foreground/70 flex-1">{group.name}</span>
                <div className="w-20 h-1.5 bg-black/[0.04] rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full rounded-full"
                    style={{ background: group.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${group.percent}%` }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                  />
                </div>
                <span className="text-[10px] text-foreground/40 w-6 text-right">{group.percent}%</span>
              </div>
            ))}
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
        <p className="text-[10px] text-foreground/30">ANBU v1.0.0</p>
      </div>
    </div>
  );
}

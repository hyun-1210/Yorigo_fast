import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Heart, Users, TrendingUp, Bell } from 'lucide-react';

export default function Landing() {
  const features = [
    { icon: Heart, label: '관계 시각화', color: '#EC4899' },
    { icon: Users, label: 'AI 코칭', color: '#8B5CF6' },
    { icon: TrendingUp, label: 'D-Day 관리', color: '#3B82F6' },
    { icon: Bell, label: '스마트 알림', color: '#22C55E' },
  ];

  return (
    <div 
      className="h-full flex flex-col items-center justify-center px-8"
      style={{
        background: 'linear-gradient(180deg, rgba(139,92,246,0.06) 0%, rgba(255,255,255,0) 40%, rgba(236,72,153,0.04) 100%)',
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="text-center"
      >
        <motion.div 
          className="w-16 h-16 mx-auto mb-5 rounded-2xl flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 50%, #EC4899 100%)',
            boxShadow: '0 12px 40px rgba(139,92,246,0.4)',
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Sparkles className="w-8 h-8 text-white" />
        </motion.div>
        
        <h1 className="text-3xl font-bold text-foreground tracking-tight">온기</h1>
        <p className="text-xs text-foreground/40 tracking-widest mt-1 mb-3">ONGI</p>
        
        <p className="text-sm text-foreground/50 leading-relaxed">
          소중한 관계를<br />체계적으로 관리하세요
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="flex items-center justify-center gap-4 mt-8"
      >
        {features.map((feature, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 + idx * 0.08 }}
            className="flex flex-col items-center gap-1.5"
          >
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: `${feature.color}12` }}
            >
              <feature.icon className="w-4.5 h-4.5" style={{ color: feature.color }} />
            </div>
            <span className="text-[9px] text-foreground/50 font-medium">{feature.label}</span>
          </motion.div>
        ))}
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="w-full mt-10"
      >
        <motion.a
          href="/api/login"
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-[14px] font-semibold text-white"
          style={{
            background: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
            boxShadow: '0 8px 24px rgba(139,92,246,0.35)',
          }}
          whileHover={{ scale: 1.02, boxShadow: '0 12px 32px rgba(139,92,246,0.45)' }}
          whileTap={{ scale: 0.98 }}
          data-testid="button-login"
        >
          시작하기
          <ArrowRight className="w-4 h-4" />
        </motion.a>
        
        <div className="flex items-center justify-center gap-3 mt-4">
          {['Google', 'GitHub', 'Apple'].map((provider) => (
            <span 
              key={provider}
              className="text-[10px] text-foreground/30 font-medium"
            >
              {provider}
            </span>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
